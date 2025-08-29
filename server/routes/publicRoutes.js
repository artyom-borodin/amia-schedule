const express = require('express');
const router = express.Router();
const db = require('../database/database');

router.get('/faculties', (req, res) => {
    db.all("SELECT * FROM faculties ORDER BY name", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

router.get('/courses', (req, res) => {
    const { facultyId } = req.query;
    let sql = "SELECT c.id, c.name, c.facultyId, f.name as facultyName FROM courses c JOIN faculties f ON c.facultyId = f.id ORDER BY c.name";
    let params = [];

    if (facultyId) {
        sql = "SELECT c.id, c.name, c.facultyId, f.name as facultyName FROM courses c JOIN faculties f ON c.facultyId = f.id WHERE c.facultyId = ? ORDER BY c.name";
        params.push(facultyId);
    }
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

router.get('/groups', (req, res) => {
    const { courseId } = req.query;
    let sql = "SELECT g.id, g.name, g.courseId, c.name as courseName FROM groups g JOIN courses c ON g.courseId = c.id ORDER BY g.name";
    let params = [];

    if (courseId) {
        sql = "SELECT g.id, g.name, g.courseId, c.name as courseName FROM groups g JOIN courses c ON g.courseId = c.id WHERE g.courseId = ? ORDER BY g.name";
        params.push(courseId);
    }

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

router.get('/departments', (req, res) => {
    db.all("SELECT * FROM departments ORDER BY name", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

router.get('/teachers', (req, res) => {
    const { departmentId } = req.query;
    let sql = "SELECT t.id, t.name, t.departmentId, d.name as departmentName FROM teachers t JOIN departments d ON t.departmentId = d.id ORDER BY t.name";
    let params = [];

    if (departmentId) {
        sql = "SELECT t.id, t.name, t.departmentId, d.name as departmentName FROM teachers t JOIN departments d ON t.departmentId = d.id WHERE t.departmentId = ? ORDER BY t.name";
        params.push(departmentId);
    }

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

router.get('/schedule', (req, res) => {
    const { targetType, targetId, date } = req.query;
    if (!targetType || !targetId || !date) {
        return res.status(400).json({ error: 'targetType, targetId, and date are required' });
    }

    const [year, month, day] = date.split('-');
    const lookupDateStudent = `${day}.${month}.${year}`;
    const lookupDateTeacher = date;

    const sql = "SELECT scheduleJson, strftime('%Y-%m-%dT%H:%M:%S.000Z', lastUpdated) as lastUpdated FROM schedules WHERE targetType = ? AND targetId = ?";
    db.get(sql, [targetType, targetId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (!row || !row.scheduleJson) {
            return res.json({ data: { schedule: null, lastUpdated: null } });
        }

        try {
            const scheduleForTarget = JSON.parse(row.scheduleJson);
            
            const daySchedule = targetType === 'group' 
                ? scheduleForTarget[lookupDateStudent]
                : scheduleForTarget[lookupDateTeacher];

            res.json({ 
                data: {
                    schedule: daySchedule || null,
                    lastUpdated: row.lastUpdated
                }
            });
        } catch (e) {
            console.error("Failed to parse schedule JSON:", e);
            res.status(500).json({ error: "Failed to parse schedule JSON" });
        }
    });
});


module.exports = router;