import React, { useState, useEffect } from 'react';
import { publicApi } from '../../../../app/services/api';
import { SCHEDULE_TYPES } from '../../constants/scheduleTypes';
import { SCHEDULE_SELECTOR_TEXTS } from '../../constants/componentTexts';
import styles from './ScheduleSelector.module.css';

const ScheduleSelector = ({ settings, onSettingsChange }) => {
    const [data, setData] = useState({
        faculties: [], courses: [], groups: [],
        departments: [], teachers: [],
    });

    useEffect(() => {
        publicApi.getFaculties().then(res => setData(prev => ({ ...prev, faculties: res.data.data })));
        publicApi.getDepartments().then(res => setData(prev => ({ ...prev, departments: res.data.data })));
    }, []);

    useEffect(() => {
        if (settings.facultyId) {
            publicApi.getCourses(settings.facultyId).then(res => setData(prev => ({ ...prev, courses: res.data.data })));
        } else {
            setData(prev => ({ ...prev, courses: [], groups: [] }));
        }
    }, [settings.facultyId]);

    useEffect(() => {
        if (settings.courseId) {
            publicApi.getGroups(settings.courseId).then(res => setData(prev => ({ ...prev, groups: res.data.data })));
        } else {
            setData(prev => ({ ...prev, groups: [] }));
        }
    }, [settings.courseId]);

    useEffect(() => {
        if (settings.departmentId) {
            publicApi.getTeachers(settings.departmentId).then(res => setData(prev => ({ ...prev, teachers: res.data.data })));
        } else {
            setData(prev => ({ ...prev, teachers: [] }));
        }
    }, [settings.departmentId]);

    const handleSettingChange = (e) => {
        const { name, value } = e.target;
        let newSettings = { ...settings, [name]: value || null };

        if (name === 'type') {
            newSettings = { type: value };
        }
        if (name === 'facultyId') {
            newSettings.courseId = null;
            newSettings.groupId = null;
        }
        if (name === 'courseId') {
            newSettings.groupId = null;
        }
        if (name === 'departmentId') {
            newSettings.teacherId = null;
        }

        onSettingsChange(newSettings);
    };

    return (
        <div className={styles.container}>
            <div className={styles.row}>
                <label>{SCHEDULE_SELECTOR_TEXTS.SHOW_SCHEDULE_LABEL}</label>
                <select name="type" value={settings.type || SCHEDULE_TYPES.STUDENT} onChange={handleSettingChange}>
                    <option value={SCHEDULE_TYPES.STUDENT}>{SCHEDULE_SELECTOR_TEXTS.TYPE_STUDENT}</option>
                    <option value={SCHEDULE_TYPES.TEACHER}>{SCHEDULE_SELECTOR_TEXTS.TYPE_TEACHER}</option>
                </select>
            </div>

            {settings.type === SCHEDULE_TYPES.STUDENT ? (
                <>
                    <div className={styles.row}>
                        <label>{SCHEDULE_SELECTOR_TEXTS.FACULTY_LABEL}</label>
                        <select name="facultyId" value={settings.facultyId || ''} onChange={handleSettingChange}>
                            <option value="">{SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_FACULTY}</option>
                            {data.faculties.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                    </div>
                    <div className={styles.row}>
                        <label>{SCHEDULE_SELECTOR_TEXTS.COURSE_LABEL}</label>
                        <select name="courseId" value={settings.courseId || ''} onChange={handleSettingChange} disabled={!settings.facultyId}>
                            <option value="">{SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_COURSE}</option>
                            {data.courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className={styles.row}>
                        <label>{SCHEDULE_SELECTOR_TEXTS.GROUP_LABEL}</label>
                        <select name="groupId" value={settings.groupId || ''} onChange={handleSettingChange} disabled={!settings.courseId}>
                            <option value="">{SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_GROUP}</option>
                            {data.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                        </select>
                    </div>
                </>
            ) : (
                <>
                    <div className={styles.row}>
                        <label>{SCHEDULE_SELECTOR_TEXTS.DEPARTMENT_LABEL}</label>
                        <select name="departmentId" value={settings.departmentId || ''} onChange={handleSettingChange}>
                            <option value="">{SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_DEPARTMENT}</option>
                            {data.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    <div className={styles.row}>
                        <label>{SCHEDULE_SELECTOR_TEXTS.TEACHER_LABEL}</label>
                        <select name="teacherId" value={settings.teacherId || ''} onChange={handleSettingChange} disabled={!settings.departmentId}>
                            <option value="">{SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_TEACHER}</option>
                            {data.teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                </>
            )}
        </div>
    );
};

export default ScheduleSelector;