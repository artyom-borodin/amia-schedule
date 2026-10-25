const db = require('../database/database');
const API_MESSAGES = require('../constants/apiMessages');

const MAX_FAILED_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

const getClientIp = (req) => {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim().length > 0) {
        return realIp.trim();
    }
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
        const parts = forwarded.split(',');
        return parts[parts.length - 1].trim();
    }
    return req.ip || req.socket?.remoteAddress || 'unknown';
};

const isRateLimited = (req) => {
    const ip = getClientIp(req);
    const entry = failedAttempts.get(ip);
    if (!entry) return false;
    if (Date.now() - entry.firstAttemptAt > WINDOW_MS) {
        failedAttempts.delete(ip);
        return false;
    }
    return entry.count >= MAX_FAILED_ATTEMPTS;
};

const recordFailedAttempt = (req) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const entry = failedAttempts.get(ip);
    if (!entry || now - entry.firstAttemptAt > WINDOW_MS) {
        failedAttempts.set(ip, { count: 1, firstAttemptAt: now });
    } else {
        entry.count += 1;
    }
};

const clearFailedAttempts = (req) => {
    failedAttempts.delete(getClientIp(req));
};

const auth = (options = {}) => {
    const { requiredPermissions = [], superAdminOnly = false } = options;

    return (req, res, next) => {
        if (isRateLimited(req)) {
            return res.status(429).json({ error: API_MESSAGES.TOO_MANY_ATTEMPTS });
        }

        const accessKey = req.headers['x-access-key'];
        if (!accessKey) {
            return res.status(401).json({ error: 'Access key is missing' });
        }

        db.get("SELECT * FROM admins WHERE accessKey = ?", [accessKey], (err, admin) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (!admin) {
                recordFailedAttempt(req);
                return res.status(401).json({ error: 'Invalid access key' });
            }

            clearFailedAttempts(req);
            req.admin = admin;

            if (superAdminOnly) {
                return admin.isSuperAdmin
                    ? next()
                    : res.status(403).json({ error: 'Super admin access required' });
            }

            if (admin.isSuperAdmin) {
                return next();
            }

            if (requiredPermissions.length === 0) {
                return next();
            }

            const sql = `SELECT permission FROM admin_permissions WHERE adminId = ?`;
            db.all(sql, [admin.id], (err, rows) => {
                if (err) return res.status(500).json({ error: err.message });
                
                const userPermissions = new Set(rows.map(r => r.permission));
                const hasPermission = requiredPermissions.every(p => userPermissions.has(p));

                if (!hasPermission) {
                    return res.status(403).json({ error: 'Insufficient permissions' });
                }
                next();
            });
        });
    };
};

auth.isRateLimited = isRateLimited;
auth.recordFailedAttempt = recordFailedAttempt;
auth.clearFailedAttempts = clearFailedAttempts;

module.exports = auth;