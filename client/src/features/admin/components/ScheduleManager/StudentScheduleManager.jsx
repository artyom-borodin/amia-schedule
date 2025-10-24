import React, { useState, useEffect } from 'react';
import { adminApi, publicApi } from '../../../../app/services/api';
import { useScheduleManager } from '../../hooks/useScheduleManager';
import { SCHEDULE_SYNC_MESSAGES } from '../../constants/messages';
import { SCHEDULE_MANAGER_TEXTS, STUDENT_SCHEDULE_MANAGER_TEXTS, MANAGE_STRUCTURE_TEXTS } from '../../constants/componentTexts';
import { formatDateTimeForDisplay } from '../../../../app/utils/dateUtils';
import AutoSyncToggle from '../AutoSyncToggle/AutoSyncToggle';
import styles from './ScheduleManager.module.css';

const StudentScheduleManager = () => {
    const [faculties, setFaculties] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedFaculty, setSelectedFaculty] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [scheduleUrl, setScheduleUrl] = useState('');
    const [autoSync, setAutoSync] = useState(false);

    const { lastUpdated, isLoading, message, handleFormSubmit } = useScheduleManager(
        selectedCourse,
        adminApi.getCourseScheduleMeta,
        SCHEDULE_SYNC_MESSAGES,
        SCHEDULE_SYNC_MESSAGES
    );

    useEffect(() => {
        publicApi.getFaculties().then(res => setFaculties(res.data.data));
    }, []);

    useEffect(() => {
        if (selectedFaculty) {
            publicApi.getCourses(selectedFaculty).then(res => setCourses(res.data.data));
            setSelectedCourse('');
        } else {
            setCourses([]);
        }
    }, [selectedFaculty]);

    useEffect(() => {
        if (selectedCourse) {
            adminApi.getScheduleUrl('course', selectedCourse)
                .then(res => {
                    setScheduleUrl(res.data.data.url || '');
                    setAutoSync(res.data.data.isEnabled || false);
                })
                .catch(() => {
                    setScheduleUrl('');
                    setAutoSync(false);
                });
        } else {
            setScheduleUrl('');
            setAutoSync(false);
        }
    }, [selectedCourse]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitAction = () => adminApi.syncStudentSchedule(selectedFaculty, selectedCourse, scheduleUrl, autoSync);
        handleFormSubmit(submitAction);
    };

    const isSubmitDisabled = !selectedFaculty || !selectedCourse || !scheduleUrl || isLoading;

    return (
        <div className={styles.container}>
            <h4>{STUDENT_SCHEDULE_MANAGER_TEXTS.TITLE}</h4>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label>{STUDENT_SCHEDULE_MANAGER_TEXTS.FACULTY_LABEL}</label>
                    <select value={selectedFaculty} onChange={e => setSelectedFaculty(e.target.value)} disabled={isLoading} required>
                        <option value="">{MANAGE_STRUCTURE_TEXTS.SELECT_FACULTY_PLACEHOLDER}</option>
                        {faculties.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                </div>
                <div className={styles.formGroup}>
                    <label>{STUDENT_SCHEDULE_MANAGER_TEXTS.COURSE_LABEL}</label>
                    <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} disabled={!selectedFaculty || isLoading} required>
                        <option value="">{MANAGE_STRUCTURE_TEXTS.COURSE_PLACEHOLDER}</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                {selectedCourse && (
                    <p className={styles.metaInfo}>
                        {SCHEDULE_MANAGER_TEXTS.LAST_UPDATED_LABEL} {lastUpdated ? formatDateTimeForDisplay(lastUpdated) : SCHEDULE_MANAGER_TEXTS.NEVER_UPDATED}
                    </p>
                )}
                <div className={styles.formGroup}>
                    <label>{STUDENT_SCHEDULE_MANAGER_TEXTS.URL_LABEL}</label>
                    <input
                        type="url"
                        value={scheduleUrl}
                        onChange={e => setScheduleUrl(e.target.value)}
                        placeholder={STUDENT_SCHEDULE_MANAGER_TEXTS.URL_PLACEHOLDER}
                        disabled={isLoading}
                        required
                    />
                </div>
                
                <AutoSyncToggle
                    isChecked={autoSync}
                    onChange={e => setAutoSync(e.target.checked)}
                    isDisabled={isLoading}
                />

                <button type="submit" disabled={isSubmitDisabled} className="primary">
                    {isLoading ? SCHEDULE_MANAGER_TEXTS.SYNC_IN_PROGRESS : SCHEDULE_MANAGER_TEXTS.SYNC_DEFAULT}
                </button>
            </form>
            {message.text && <pre className={`${styles.message} ${styles[message.type]}`}>{message.text}</pre>}
        </div>
    );
};

export default StudentScheduleManager;