import React, { useState, useEffect } from 'react';
import { adminApi, publicApi } from '../../../../app/services/api';
import { useScheduleManager } from '../../hooks/useScheduleManager';
import { SCHEDULE_JSON_UPLOAD_MESSAGES } from '../../constants/messages';
import { SCHEDULE_MANAGER_TEXTS, STUDENT_SCHEDULE_MANAGER_TEXTS, MANAGE_STRUCTURE_TEXTS } from '../../constants/componentTexts';
import { formatDateTimeForDisplay } from '../../../../app/utils/dateUtils';
import styles from './ScheduleManager.module.css';

const LESSON_PREVIEW_LIMIT = 3;

const buildStats = (lessons) => ({
    groups: new Set(lessons.map((lesson) => lesson.group)).size,
    lessons: lessons.length,
    joint: lessons.filter((lesson) => lesson.isJoint).length,
});

const StudentScheduleManager = () => {
    const [faculties, setFaculties] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedFaculty, setSelectedFaculty] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [fileName, setFileName] = useState('');
    const [lessons, setLessons] = useState(null);
    const [fileError, setFileError] = useState('');

    const { lastUpdated, isLoading, message, handleFormSubmit } = useScheduleManager(
        selectedCourse,
        adminApi.getCourseScheduleMeta,
        SCHEDULE_JSON_UPLOAD_MESSAGES,
        SCHEDULE_JSON_UPLOAD_MESSAGES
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

    const resetFile = () => {
        setFileName('');
        setLessons(null);
        setFileError('');
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                if (!Array.isArray(parsed)) {
                    setFileError(SCHEDULE_JSON_UPLOAD_MESSAGES.NOT_ARRAY);
                    setLessons(null);
                    return;
                }
                if (parsed.length === 0) {
                    setFileError(SCHEDULE_JSON_UPLOAD_MESSAGES.EMPTY);
                    setLessons(null);
                    return;
                }
                setFileName(file.name);
                setLessons(parsed);
                setFileError('');
            } catch {
                setFileError(SCHEDULE_JSON_UPLOAD_MESSAGES.INVALID_JSON);
                setLessons(null);
            }
        };
        reader.readAsText(file);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitAction = () => adminApi.uploadStudentSchedule(selectedCourse, lessons);
        handleFormSubmit(submitAction);
    };

    const isSubmitDisabled = !selectedFaculty || !selectedCourse || !lessons || isLoading;
    const stats = lessons ? buildStats(lessons) : null;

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
                    <label>{STUDENT_SCHEDULE_MANAGER_TEXTS.FILE_LABEL}</label>
                    <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleFileChange}
                        disabled={isLoading}
                        required={!lessons}
                    />
                    <p className={styles.hint}>{STUDENT_SCHEDULE_MANAGER_TEXTS.FILE_HINT}</p>
                </div>

                {fileError && <pre className={`${styles.message} ${styles.error}`}>{fileError}</pre>}

                {lessons && (
                    <div className={styles.metaInfo}>
                        {fileName} — {STUDENT_SCHEDULE_MANAGER_TEXTS.STATS_GROUPS}: {stats.groups},{' '}
                        {STUDENT_SCHEDULE_MANAGER_TEXTS.STATS_LESSONS}: {stats.lessons},{' '}
                        {STUDENT_SCHEDULE_MANAGER_TEXTS.STATS_JOINT}: {stats.joint}
                        <br />
                        {STUDENT_SCHEDULE_MANAGER_TEXTS.PREVIEW_TITLE}{' '}
                        {lessons.slice(0, LESSON_PREVIEW_LIMIT).map((lesson, index) => (
                            <span key={index}>
                                {index > 0 && '; '}
                                {lesson.group} {lesson.date} {lesson.time} {lesson.subject}
                            </span>
                        ))}
                        <br />
                        <button type="button" onClick={resetFile} disabled={isLoading}>
                            {STUDENT_SCHEDULE_MANAGER_TEXTS.REPLACE_FILE_BUTTON}
                        </button>
                    </div>
                )}

                <button type="submit" disabled={isSubmitDisabled} className="primary">
                    {isLoading ? STUDENT_SCHEDULE_MANAGER_TEXTS.UPLOAD_IN_PROGRESS : STUDENT_SCHEDULE_MANAGER_TEXTS.UPLOAD_DEFAULT}
                </button>
            </form>
            {message.text && <pre className={`${styles.message} ${styles[message.type]}`}>{message.text}</pre>}
        </div>
    );
};

export default StudentScheduleManager;
