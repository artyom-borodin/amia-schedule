const db = require('../database/database');
const crypto = require('crypto');
const fs = require('fs');
const xlsx = require('xlsx');
const axios = require('axios');
const StudentParser = require('../parsers/studentParser');
const TeacherParser = require('../parsers/teacherParser');
const API_MESSAGES = require('../constants/apiMessages');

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
    db.all("SELECT id, accessKey, createdAt FROM admins WHERE isSuperAdmin = 0", [], (err, rows) => {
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
        'MANAGE_DEPARTMENTS', 'UPLOAD_SCHEDULE'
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

const findOrCreate = (db, table, data) => {
    return new Promise((resolve, reject) => {
        const keys = Object.keys(data);
        const whereClause = keys.map(k => `${k} = ?`).join(' AND ');
        const whereValues = Object.values(data);

        db.get(`SELECT id FROM ${table} WHERE ${whereClause}`, whereValues, (err, row) => {
            if (err) return reject(err);
            if (row) return resolve(row.id);

            const columns = keys.join(', ');
            const placeholders = keys.map(() => '?').join(', ');
            db.run(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`, whereValues, function(err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    });
};

const upsertSchedule = (db, type, id, scheduleData) => {
    const sql = `
        INSERT INTO schedules (targetType, targetId, scheduleJson, lastUpdated)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(targetType, targetId) 
        DO UPDATE SET scheduleJson = excluded.scheduleJson, lastUpdated = CURRENT_TIMESTAMP;
    `;
    const json = JSON.stringify(scheduleData);
    return new Promise((resolve, reject) => {
        db.run(sql, [type, id, json], function(err) {
            if (err) return reject(err);
            resolve();
        });
    });
};

const clearDataForContext = (db, type, contextId) => {
    return new Promise((resolve, reject) => {
        let targetTable, idColumn, targetType;

        if (type === 'student') {
            targetTable = 'groups';
            idColumn = 'courseId';
            targetType = 'group';
        } else if (type === 'teacher') {
            targetTable = 'teachers';
            idColumn = 'departmentId';
            targetType = 'teacher';
        } else {
            return reject(new Error('Invalid type for clearing data'));
        }

        const deleteSchedulesSql = `
            DELETE FROM schedules 
            WHERE targetType = ? 
            AND targetId IN (SELECT id FROM ${targetTable} WHERE ${idColumn} = ?)
        `;
        const deleteTargetsSql = `DELETE FROM ${targetTable} WHERE ${idColumn} = ?`;

        db.serialize(() => {
            db.run(deleteSchedulesSql, [targetType, contextId], (err) => {
                if (err) return reject(err);
                db.run(deleteTargetsSql, [contextId], (err) => {
                    if (err) return reject(err);
                    resolve();
                });
            });
        });
    });
};

const processAndSaveSchedule = async (res, parser, workbook, contextId, type, options = {}) => {
    try {
        const scheduleData = type === 'student' ? parser.parse(workbook, options.faculty, options.course) : parser.parse(workbook);
        const targets = Object.keys(scheduleData);
        if (targets.length === 0) {
            return res.status(400).json({ error: 'Не удалось извлечь данные из файла. Возможно, он пуст или имеет неверный формат.' });
        }

        await new Promise((resolve, reject) => db.run('BEGIN TRANSACTION', err => err ? reject(err) : resolve()));

        await clearDataForContext(db, type, contextId);

        let successCount = 0;
        if (type === 'student') {
            for (const groupName of targets) {
                const groupId = await findOrCreate(db, 'groups', { name: groupName, courseId: contextId });
                await upsertSchedule(db, 'group', groupId, scheduleData[groupName]);
                successCount++;
            }
        } else {
            for (const teacherName of targets) {
                const teacherId = await findOrCreate(db, 'teachers', { name: teacherName, departmentId: contextId });
                await upsertSchedule(db, 'teacher', teacherId, scheduleData[teacherName]);
                successCount++;
            }
        }

        await new Promise((resolve, reject) => db.run('COMMIT', err => err ? reject(err) : resolve()));

        res.status(200).json({
            message: `Успешно обработано и сохранено ${successCount} расписаний.`,
        });

    } catch (processingError) {
        await new Promise(resolve => db.run('ROLLBACK', () => resolve()));
        console.error("Schedule processing error:", processingError);
        res.status(500).json({
            error: `Произошла ошибка во время обработки: ${processingError.message}. Все изменения отменены.`,
        });
    }
};

exports.syncStudentSchedule = async (req, res) => {
    const { facultyId, courseId, url } = req.body;
    if (!facultyId || !courseId || !url) {
        return res.status(400).json({ error: 'facultyId, courseId and url are required' });
    }

    try {
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const workbook = xlsx.read(response.data, { type: 'buffer', cellDates: true });
        
        const facultyRow = await new Promise((resolve, reject) => db.get('SELECT name FROM faculties WHERE id = ?', [facultyId], (err, row) => err ? reject(err) : resolve(row)));
        const courseRow = await new Promise((resolve, reject) => db.get('SELECT name FROM courses WHERE id = ?', [courseId], (err, row) => err ? reject(err) : resolve(row)));
        
        const facultyName = facultyRow ? facultyRow.name.toLowerCase() : '';
        const courseName = courseRow ? courseRow.name.charAt(0) : '';

        const parser = new StudentParser();
        await processAndSaveSchedule(res, parser, workbook, courseId, 'student', { faculty: facultyName, course: courseName });
    } catch (error) {
        console.error("Failed to download or parse student schedule:", error);
        res.status(500).json({ error: `Ошибка загрузки или обработки файла: ${error.message}` });
    }
};

exports.uploadTeacherSchedule = async (req, res) => {
    const { departmentId } = req.body;
    const file = req.file;
    if (!departmentId || !file) {
        return res.status(400).json({ error: 'departmentId and a file are required' });
    }
    try {
        const workbook = xlsx.readFile(file.path, { cellDates: true });
        const parser = new TeacherParser();
        await processAndSaveSchedule(res, parser, workbook, departmentId, 'teacher');
    } finally {
        fs.unlink(file.path, (err) => {
            if (err) console.error(`Failed to delete temp file: ${file.path}`, err);
        });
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