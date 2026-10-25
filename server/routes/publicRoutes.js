const express = require('express');
const router = express.Router();
const db = require('../database/database');

router.get('/settings/disclaimers', (req, res) => {
    db.all("SELECT key, value FROM app_settings WHERE key LIKE 'disclaimer_%'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const settings = rows.reduce((acc, row) => {
            const simpleKey = row.key.replace('disclaimer_', '');
            acc[simpleKey] = row.value;
            return acc;
        }, {});

        res.json({ data: settings });
    });
});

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
    const { targetType, targetId, date, startDate, endDate } = req.query;
    if (!targetType || !targetId || (!date && (!startDate || !endDate))) {
        return res.status(400).json({ error: 'targetType, targetId, and date (or startDate/endDate) are required' });
    }

    const findDaySchedule = (scheduleForTarget, isoDate) => {
        if (scheduleForTarget[isoDate]) return scheduleForTarget[isoDate];
        const [year, month, day] = isoDate.split('-');
        return scheduleForTarget[`${day}.${month}.${year}`] || null;
    };

    const sql = "SELECT scheduleJson, strftime('%Y-%m-%dT%H:%M:%S.000Z', lastUpdated) as lastUpdated FROM schedules WHERE targetType = ? AND targetId = ?";
    db.get(sql, [targetType, targetId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (!row || !row.scheduleJson) {
            return res.json({ data: { schedule: null, lastUpdated: null } });
        }

        try {
            const scheduleForTarget = JSON.parse(row.scheduleJson);
            let scheduleResponse = null;

            if (date) { // Daily view
                scheduleResponse = findDaySchedule(scheduleForTarget, date);
            } else { // Weekly view
                scheduleResponse = {};
                const start = new Date(startDate);
                const end = new Date(endDate);
                const maxRangeMs = 31 * 24 * 60 * 60 * 1000;

                if (
                    Number.isNaN(start.getTime()) ||
                    Number.isNaN(end.getTime()) ||
                    end < start ||
                    (end - start) > maxRangeMs
                ) {
                    return res.status(400).json({ error: 'Invalid date range (maximum 31 days)' });
                }

                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    const year = d.getFullYear();
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');

                    const isoDate = `${year}-${month}-${day}`;
                    const daySchedule = findDaySchedule(scheduleForTarget, isoDate);

                    if (daySchedule && daySchedule.length > 0) {
                        scheduleResponse[isoDate] = daySchedule;
                    }
                }
            }

            res.json({ 
                data: {
                    schedule: scheduleResponse || null,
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