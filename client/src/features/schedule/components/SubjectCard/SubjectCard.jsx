import React from 'react';
import { SUBJECT_STATUS } from '../../constants/timeline';
import { FireIcon, ClockIcon, CheckIcon } from '../../../../components/icons';
import styles from './SubjectCard.module.css';

const TimelineIcon = ({ status }) => {
    switch (status) {
        case SUBJECT_STATUS.PRESENT:
            return <FireIcon />;
        case SUBJECT_STATUS.PAST:
            return <CheckIcon />;
        case SUBJECT_STATUS.FUTURE:
        default:
            return <ClockIcon />;
    }
};

const SubjectCard = ({ subject, status, isLast }) => {
    const [startTime, endTime] = subject.time.split('-');

    return (
        <div className={styles.wrapper}>
            <div className={styles.time}>
                <span className={styles.startTime}>{startTime}</span>
                {endTime && <span className={styles.endTime}>{endTime}</span>}
            </div>

            <div className={styles.gutter}>
                <div className={`${styles.icon} ${styles[status]}`}>
                    <TimelineIcon status={status} />
                </div>
                {!isLast && <div className={styles.line} />}
            </div>

            <div className={`${styles.card} ${styles[status]} card`}>
                <div className={styles.details}>
                    <p className={styles.content}>{subject.content}</p>
                    {subject.type && <span className={styles.type}>{subject.type}</span>}
                </div>
            </div>
        </div>
    );
};

export default SubjectCard;