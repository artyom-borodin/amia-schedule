const db = require('../database/database');
const TeacherParser = require('../parsers/teacherParser');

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

        db.run(deleteSchedulesSql, [targetType, contextId], (err) => {
            if (err) return reject(err);
            db.run(deleteTargetsSql, [contextId], (err) => {
                if (err) return reject(err);
                resolve();
            });
        });
    });
};

exports.processAndSaveSchedule = async (workbook, departmentId) => {
    const parser = new TeacherParser();
    const scheduleData = parser.parse(workbook);
    const targets = Object.keys(scheduleData);

    if (targets.length === 0) {
        throw new Error('Не удалось извлечь данные из файла. Возможно, он пуст или имеет неверный формат.');
    }

    await new Promise((resolve, reject) => db.run('BEGIN TRANSACTION', err => err ? reject(err) : resolve()));

    try {
        await clearDataForContext(db, 'teacher', departmentId);

        let successCount = 0;
        for (const teacherName of targets) {
            const teacherId = await findOrCreate(db, 'teachers', { name: teacherName, departmentId });
            await upsertSchedule(db, 'teacher', teacherId, scheduleData[teacherName]);
            successCount++;
        }

        await new Promise((resolve, reject) => db.run('COMMIT', err => err ? reject(err) : resolve()));

        return { success: true, message: `Успешно обработано и сохранено ${successCount} расписаний.` };

    } catch (processingError) {
        await new Promise(resolve => db.run('ROLLBACK', () => resolve()));
        console.error("Schedule processing error:", processingError);
        throw new Error(`Произошла ошибка во время обработки: ${processingError.message}. Все изменения отменены.`);
    }
};

const toIsoDate = (rawDate) => {
    const match = String(rawDate).match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : String(rawDate);
};

exports.saveStudentScheduleFromJson = async (courseId, lessons) => {
    if (!Array.isArray(lessons) || lessons.length === 0) {
        throw new Error('В JSON нет занятий для сохранения.');
    }

    const groupedSchedules = {};
    for (const lesson of lessons) {
        const groupName = String(lesson.group);
        const isoDate = toIsoDate(lesson.date);
        if (!groupedSchedules[groupName]) groupedSchedules[groupName] = {};
        if (!groupedSchedules[groupName][isoDate]) groupedSchedules[groupName][isoDate] = [];
        groupedSchedules[groupName][isoDate].push({
            ...lesson,
            group: groupName,
            date: isoDate,
            content: lesson.content || lesson.content_raw || lesson.subject || null,
        });
    }

    const groupNames = Object.keys(groupedSchedules);

    await new Promise((resolve, reject) => db.run('BEGIN TRANSACTION', err => err ? reject(err) : resolve()));

    try {
        await clearDataForContext(db, 'student', courseId);

        for (const groupName of groupNames) {
            const groupId = await findOrCreate(db, 'groups', { name: groupName, courseId });
            await upsertSchedule(db, 'group', groupId, groupedSchedules[groupName]);
        }

        await new Promise((resolve, reject) => db.run('COMMIT', err => err ? reject(err) : resolve()));

        return { success: true, message: `Успешно сохранено расписание для групп: ${groupNames.join(', ')}.` };

    } catch (processingError) {
        await new Promise(resolve => db.run('ROLLBACK', () => resolve()));
        console.error("Student schedule saving error:", processingError);
        throw new Error(`Произошла ошибка во время сохранения: ${processingError.message}. Все изменения отменены.`);
    }
};