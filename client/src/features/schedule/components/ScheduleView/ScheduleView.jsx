import React from 'react';
import { SCHEDULE_MESSAGES } from '../../constants/messages';
import { getSubjectStatus } from '../../utils/timeUtils';
import SubjectCard from '../SubjectCard/SubjectCard';
import { VIEW_MODES } from '../../constants/viewModes';
import { RU_LOCALE_STRING } from '../../../../app/constants/localeConstants';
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
    if (!Array.isArray(data)) return [];
    
    return [...data].sort((a, b) => {
        const timeA = timeToMinutes(a.time);
        const timeB = timeToMinutes(b.time);
        return timeA - timeB;
    });
};

const DaySchedule = ({ subjects, currentDate }) => {
    const transformedData = transformScheduleData(subjects);
    if (transformedData.length === 0) {
        return null;
    }
    return transformedData.map((subject, index) => {
        const status = getSubjectStatus(subject.time, currentDate);
        const isLast = index === transformedData.length - 1;
        return (
            <SubjectCard
                key={`${subject.time}-${subject.subject || subject.content}-${subject.teacher || ''}`}
                subject={subject}
                status={status}
                isLast={isLast}
            />
        );
    });
};

const ScheduleView = ({ scheduleData, isLoading, error, currentDate, viewMode }) => {
    if (isLoading) return <div className={styles.status}>{SCHEDULE_MESSAGES.LOADING}</div>;
    if (error) return <div className={`${styles.status} ${styles.error}`}>{error}</div>;

    if (viewMode === VIEW_MODES.DAY) {
        if (!scheduleData || scheduleData.length === 0) {
            return <div className={styles.status}>{SCHEDULE_MESSAGES.NO_LESSONS}</div>;
        }
        return (
            <div className={styles.view}>
                <DaySchedule subjects={scheduleData} currentDate={currentDate} />
            </div>
        );
    }

    if (viewMode === VIEW_MODES.WEEK) {
        if (!scheduleData || Object.keys(scheduleData).length === 0) {
            return <div className={styles.status}>{SCHEDULE_MESSAGES.NO_LESSONS_WEEK}</div>;
        }

        const sortedDates = Object.keys(scheduleData).sort((a, b) => new Date(a) - new Date(b));

        return (
            <div className={styles.weekContainer}>
                {sortedDates.map(dateStr => {
                    const date = new Date(dateStr);
                    const dayOfWeek = date.toLocaleDateString(RU_LOCALE_STRING, { weekday: 'long' });
                    const formattedDate = date.toLocaleDateString(RU_LOCALE_STRING, { day: '2-digit', month: '2-digit' });

                    return (
                        <div key={dateStr} className={styles.daySection}>
                            <h3 className={styles.dayHeader}>{dayOfWeek}, {formattedDate}</h3>
                            <div className={styles.view}>
                                <DaySchedule subjects={scheduleData[dateStr]} currentDate={date} />
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    return null;
};

export default ScheduleView;