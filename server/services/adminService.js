const db = require('../database/database');
const crypto = require('crypto');
const xlsx = require('xlsx');
const axios = require('axios');
const { processAndSaveSchedule } = require('./scheduleService');
const API_MESSAGES = require('../constants/apiMessages');
const { convertAndReadWorkbook } = require('../utils/converter');

exports.loginAdmin = (req, res) => {
    const { accessKey } = req.body;
    if (!accessKey) {
        return res.status(400).json({ error: API_MESSAGES.ACCESS_KEY_REQUIRED });
    }
    db.get("SELECT id, isSuperAdmin FROM admins WHERE accessKey = ?", [accessKey], (err, admin) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!admin) return res.status(401).json({ error: API_MESSAGES.INVALID_ACCESS_KEY });
        
        if (admin.isSuperAdmin) {
            res.json({ 
                message: API_MESSAGES.LOGIN_SUCCESS, 
                data: { 
                    isSuperAdmin: true,
                    permissions: []
                } 
            });
        } else {
            db.all("SELECT permission FROM admin_permissions WHERE adminId = ?", [admin.id], (permErr, perms) => {
                if (permErr) return res.status(500).json({ error: permErr.message });
                
                res.json({ 
                    message: API_MESSAGES.LOGIN_SUCCESS, 
                    data: { 
                        isSuperAdmin: false,
                        permissions: perms.map(p => p.permission)
                    } 
                });
            });
        }
    });
};

exports.createAdmin = (req, res) => {
    const newAdminKey = crypto.randomBytes(4).toString('hex').slice(0, 7);
    db.run('INSERT INTO admins (accessKey, isSuperAdmin) VALUES (?, 0)', [newAdminKey], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({
            message: 'Admin created successfully',
            data: { id: this.lastID, accessKey: newAdminKey }
        });
    });
};

exports.getAllAdmins = (req, res) => {
    db.all("SELECT id, accessKey, description, createdAt FROM admins WHERE isSuperAdmin = 0 ORDER BY id", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
};

exports.deleteAdmin = (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM admins WHERE id = ? AND isSuperAdmin = 0', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Admin not found or is a super admin' });
        res.json({ message: 'Admin deleted successfully' });
    });
};

exports.updateAdmin = (req, res) => {
    const { id } = req.params;
    const { description } = req.body;

    if (typeof description === 'undefined') {
        return res.status(400).json({ error: 'Description field is required' });
    }

    db.run('UPDATE admins SET description = ? WHERE id = ?', [description, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Admin not found' });
        res.json({ message: 'Admin updated successfully' });
    });
};

exports.getAdminPermissions = (req, res) => {
    const { id } = req.params;
    db.all("SELECT permission FROM admin_permissions WHERE adminId = ?", [id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows.map(r => r.permission) });
    });
};

exports.updateAdminPermissions = (req, res) => {
    const { id } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
        return res.status(400).json({ error: 'Permissions must be an array' });
    }

    const validPermissions = [
        'MANAGE_FACULTIES', 'MANAGE_COURSES',
        'MANAGE_DEPARTMENTS', 'UPLOAD_SCHEDULE',
        'MANAGE_SETTINGS'
    ];
    const arePermissionsValid = permissions.every(p => validPermissions.includes(p));
    if (!arePermissionsValid) {
        return res.status(400).json({ error: 'One or more permissions are invalid' });
    }

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.run('DELETE FROM admin_permissions WHERE adminId = ?', [id], (err) => {
            if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: err.message });
            }

            if (permissions.length > 0) {
                const stmt = db.prepare('INSERT INTO admin_permissions (adminId, permission) VALUES (?, ?)');
                permissions.forEach(permission => {
                    stmt.run(id, permission);
                });
                stmt.finalize((err) => {
                    if (err) {
                        db.run('ROLLBACK');
                        return res.status(500).json({ error: err.message });
                    }
                    db.run('COMMIT');
                    res.json({ message: 'Permissions updated successfully' });
                });
            } else {
                db.run('COMMIT');
                res.json({ message: 'Permissions cleared successfully' });
            }
        });
    });
};

const addEntity = (tableName, requiredFields) => (req, res) => {
    const fields = requiredFields.map(f => req.body[f]).filter(Boolean);
    if (fields.length !== requiredFields.length) {
        return res.status(400).json({ error: `Missing required fields: ${requiredFields.join(', ')}` });
    }

    const columns = requiredFields.join(', ');
    const placeholders = requiredFields.map(() => '?').join(', ');
    const sql = `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`;

    db.run(sql, fields, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ data: { id: this.lastID, ...req.body } });
    });
};

exports.addFaculty = addEntity('faculties', ['name']);
exports.addDepartment = addEntity('departments', ['name']);
exports.addCourse = addEntity('courses', ['name', 'facultyId']);

exports.deleteEntity = (tableName) => (req, res) => {
    const { id } = req.params;
    const allowedTables = ['faculties', 'courses', 'groups', 'departments', 'teachers'];
    if (!allowedTables.includes(tableName)) {
        return res.status(400).json({ error: 'Invalid entity type' });
    }

    db.run(`DELETE FROM ${tableName} WHERE id = ?`, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Entity not found' });
        res.json({ message: `${tableName.slice(0, -1)} deleted successfully` });
    });
};

const upsertSyncSource = (type, targetId, url, isEnabled) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO schedule_sync_sources (type, targetId, url, isEnabled, lastCheckedAt, lastSyncStatus)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(type, targetId)
            DO UPDATE SET url = excluded.url, isEnabled = excluded.isEnabled;
        `;
        db.run(sql, [type, targetId, url, isEnabled ? 1 : 0, new Date().toISOString(), 'pending'], (err) => {
            if (err) {
                console.error(`Failed to save sync source for ${type} ${targetId}:`, err);
                return reject(err);
            }
            resolve();
        });
    });
};

exports.syncStudentSchedule = async (req, res) => {
    const { courseId, url, autoSyncEnabled } = req.body;
    if (!courseId || !url) {
        return res.status(400).json({ error: 'courseId and url are required' });
    }

    try {
        await upsertSyncSource('course', courseId, url, autoSyncEnabled);
        
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const workbook = xlsx.read(response.data, { type: 'buffer', cellDates: true });
        
        const result = await processAndSaveSchedule(workbook, courseId, 'student');
        res.status(200).json(result);
    } catch (error) {
        console.error("Failed to download or parse student schedule:", error);
        const errorMessage = error.message || 'Неизвестная ошибка';
        res.status(500).json({ error: `Ошибка загрузки или обработки файла: ${errorMessage}` });
    }
};

exports.syncTeacherSchedule = async (req, res) => {
    const { departmentId, url, autoSyncEnabled } = req.body;
    if (!departmentId || !url) {
        return res.status(400).json({ error: 'departmentId and url are required' });
    }
    try {
        await upsertSyncSource('department', departmentId, url, autoSyncEnabled);

        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const workbook =  await convertAndReadWorkbook(response.data)
        
        const result = await processAndSaveSchedule(workbook, departmentId, 'teacher');
        res.status(200).json(result);
    } catch (error) {
        console.error("Failed to download or parse teacher schedule:", error);
        const errorMessage = error.message || 'Неизвестная ошибка';
        res.status(500).json({ error: `Ошибка загрузки или обработки файла: ${errorMessage}` });
    }
};

exports.getCourseScheduleMeta = (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT strftime('%Y-%m-%dT%H:%M:%S.000Z', MAX(s.lastUpdated)) as lastUpdated 
        FROM schedules s 
        JOIN groups g ON s.targetId = g.id 
        WHERE s.targetType = 'group' AND g.courseId = ?`;
    
    db.get(sql, [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: { lastUpdated: row?.lastUpdated || null } });
    });
};

exports.getDepartmentScheduleMeta = (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT strftime('%Y-%m-%dT%H:%M:%S.000Z', MAX(s.lastUpdated)) as lastUpdated 
        FROM schedules s 
        JOIN teachers t ON s.targetId = t.id 
        WHERE s.targetType = 'teacher' AND t.departmentId = ?`;
    
    db.get(sql, [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: { lastUpdated: row?.lastUpdated || null } });
    });
};

exports.getScheduleUrl = (req, res) => {
    const { type, id } = req.params;
    if (!['course', 'department'].includes(type)) {
        return res.status(400).json({ error: 'Invalid schedule type context' });
    }
    if (!id) {
        return res.status(400).json({ error: 'Entity ID is required' });
    }
    const sql = 'SELECT url, isEnabled FROM schedule_sync_sources WHERE type = ? AND targetId = ?';
    db.get(sql, [type, id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({
            data: {
                url: row?.url || null,
                isEnabled: row ? !!row.isEnabled : false
            }
        });
    });
};

exports.updateDisclaimers = (req, res) => {
    const { student, teacher } = req.body;

    if (typeof student === 'undefined' || typeof teacher === 'undefined') {
        return res.status(400).json({ error: 'Both student and teacher disclaimers are required.' });
    }

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        
        const sql = `INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)`;
        
        db.run(sql, ['disclaimer_student', student]);
        db.run(sql, ['disclaimer_teacher', teacher]);

        db.run('COMMIT', (err) => {
            if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Надписи успешно обновлены!' });
        });
    });
};