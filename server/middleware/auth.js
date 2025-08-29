const db = require('../database/database');

const auth = (options = {}) => {
    const { requiredPermissions = [], superAdminOnly = false } = options;

    return (req, res, next) => {
        const accessKey = req.headers['x-access-key'];
        if (!accessKey) {
            return res.status(401).json({ error: 'Access key is missing' });
        }

        db.get("SELECT * FROM admins WHERE accessKey = ?", [accessKey], (err, admin) => {
            if (err || !admin) {
                return res.status(401).json({ error: 'Invalid access key' });
            }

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

module.exports = auth;