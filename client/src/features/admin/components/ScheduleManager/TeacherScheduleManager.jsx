import React, { useState, useEffect } from 'react';
import { adminApi, publicApi } from '../../../../app/services/api';
import { useScheduleManager } from '../../hooks/useScheduleManager';
import { SCHEDULE_UPLOAD_MESSAGES } from '../../constants/messages';
import { SCHEDULE_MANAGER_TEXTS, TEACHER_SCHEDULE_MANAGER_TEXTS, MANAGE_STRUCTURE_TEXTS } from '../../constants/componentTexts';
import { formatDateTimeForDisplay } from '../../../../app/utils/dateUtils';
import FileInput from '../../../../components/FileInput/FileInput';
import styles from './ScheduleManager.module.css';

const TeacherScheduleManager = () => {
    const [departments, setDepartments] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const { lastUpdated, isLoading, message, handleFormSubmit } = useScheduleManager(
        selectedDepartment,
        adminApi.getDepartmentScheduleMeta,
        SCHEDULE_UPLOAD_MESSAGES,
        SCHEDULE_UPLOAD_MESSAGES
    );

    useEffect(() => {
        publicApi.getDepartments().then(res => setDepartments(res.data.data));
    }, []);

    const handleFileChange = (file) => {
        setSelectedFile(file);
    };

    const handleClearFile = () => {
        setSelectedFile(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitAction = () => adminApi.uploadTeacherSchedule(selectedDepartment, selectedFile);
        handleFormSubmit(submitAction).then(() => {
            setSelectedFile(null);
        });
    };

    const isSubmitDisabled = !selectedDepartment || !selectedFile || isLoading;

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
                    <label>{TEACHER_SCHEDULE_MANAGER_TEXTS.FILE_LABEL}</label>
                    <p className={styles.hint}>{TEACHER_SCHEDULE_MANAGER_TEXTS.FILE_UPLOAD_HINT}</p>
                    <FileInput
                        selectedFile={selectedFile}
                        onChange={handleFileChange}
                        onClear={handleClearFile}
                        label={TEACHER_SCHEDULE_MANAGER_TEXTS.FILE_INPUT_LABEL}
                        accept=".xlsx, .xls"
                        disabled={isLoading}
                    />
                </div>
                <button type="submit" disabled={isSubmitDisabled} className="primary">
                    {isLoading ? SCHEDULE_MANAGER_TEXTS.UPLOAD_IN_PROGRESS : SCHEDULE_MANAGER_TEXTS.UPLOAD_DEFAULT}
                </button>
            </form>
            {message.text && <pre className={`${styles.message} ${styles[message.type]}`}>{message.text}</pre>}
        </div>
    );
};

export default TeacherScheduleManager;