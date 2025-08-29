import React from 'react';
import { SCHEDULE_MESSAGES } from '../../constants/messages';
import { getSubjectStatus } from '../../utils/timeUtils';
import SubjectCard from '../SubjectCard/SubjectCard';
import styles from './ScheduleView.module.css';

const timeToMinutes = (timeStr) => {
    const startTime = timeStr.split('-')[0];
    const [hours, minutes] = startTime.split('.').map(Number);
    if (isNaN(hours) || isNaN(minutes)) {
        return Infinity;
    }
    return hours * 60 + minutes;
};

const transformScheduleData = (data) => {
    if (!data) return [];
    
    return [...data].sort((a, b) => {
        const timeA = timeToMinutes(a.time);
        const timeB = timeToMinutes(b.time);
        return timeA - timeB;
    });
};

const ScheduleView = ({ scheduleData, isLoading, error, currentDate }) => {
    if (isLoading) return <div className={styles.status}>{SCHEDULE_MESSAGES.LOADING}</div>;
    if (error) return <div className={`${styles.status} ${styles.error}`}>{error}</div>;

    const transformedData = transformScheduleData(scheduleData);

    if (transformedData.length === 0) {
        return <div className={styles.status}>{SCHEDULE_MESSAGES.NO_LESSONS}</div>;
    }

    return (
        <div className={styles.view}>
            {transformedData.map((subject, index) => {
                const status = getSubjectStatus(subject.time, currentDate);
                const isLast = index === transformedData.length - 1;
                return (
                    <SubjectCard
                        key={`${subject.time}-${subject.content}`}
                        subject={subject}
                        status={status}
                        isLast={isLast}
                    />
                );
            })}
        </div>
    );
};

export default ScheduleView;