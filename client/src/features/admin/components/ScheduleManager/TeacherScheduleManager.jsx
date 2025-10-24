import React, { useState, useEffect } from 'react';
import { adminApi, publicApi } from '../../../../app/services/api';
import { useScheduleManager } from '../../hooks/useScheduleManager';
import { SCHEDULE_SYNC_MESSAGES } from '../../constants/messages';
import { SCHEDULE_MANAGER_TEXTS, TEACHER_SCHEDULE_MANAGER_TEXTS, MANAGE_STRUCTURE_TEXTS } from '../../constants/componentTexts';
import { formatDateTimeForDisplay } from '../../../../app/utils/dateUtils';
import AutoSyncToggle from '../AutoSyncToggle/AutoSyncToggle';
import styles from './ScheduleManager.module.css';

const TeacherScheduleManager = () => {
    const [departments, setDepartments] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [scheduleUrl, setScheduleUrl] = useState('');
    const [autoSync, setAutoSync] = useState(false);

    const { lastUpdated, isLoading, message, handleFormSubmit } = useScheduleManager(
        selectedDepartment,
        adminApi.getDepartmentScheduleMeta,
        SCHEDULE_SYNC_MESSAGES,
        SCHEDULE_SYNC_MESSAGES
    );

    useEffect(() => {
        publicApi.getDepartments().then(res => setDepartments(res.data.data));
    }, []);

    useEffect(() => {
        if (selectedDepartment) {
            adminApi.getScheduleUrl('department', selectedDepartment)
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
    }, [selectedDepartment]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitAction = () => adminApi.syncTeacherSchedule(selectedDepartment, scheduleUrl, autoSync);
        handleFormSubmit(submitAction);
    };

    const isSubmitDisabled = !selectedDepartment || !scheduleUrl || isLoading;

    return (
        <div className={styles.container}>
            <h4>{TEACHER_SCHEDULE_MANAGER_TEXTS.TITLE}</h4>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label>{TEACHER_SCHEDULE_MANAGER_TEXTS.DEPARTMENT_LABEL}</label>
                    <select value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)} disabled={isLoading} required>
                        <option value="">{MANAGE_STRUCTURE_TEXTS.SELECT_DEPARTMENT_PLACEHOLDER}</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                </div>
                {selectedDepartment && (
                    <p className={styles.metaInfo}>
                        {SCHEDULE_MANAGER_TEXTS.LAST_UPDATED_LABEL} {lastUpdated ? formatDateTimeForDisplay(lastUpdated) : SCHEDULE_MANAGER_TEXTS.NEVER_UPDATED}
                    </p>
                )}
                <div className={styles.formGroup}>
                    <label>{TEACHER_SCHEDULE_MANAGER_TEXTS.URL_LABEL}</label>
                    <input
                        type="url"
                        value={scheduleUrl}
                        onChange={e => setScheduleUrl(e.target.value)}
                        placeholder={TEACHER_SCHEDULE_MANAGER_TEXTS.URL_PLACEHOLDER}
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

export default TeacherScheduleManager;