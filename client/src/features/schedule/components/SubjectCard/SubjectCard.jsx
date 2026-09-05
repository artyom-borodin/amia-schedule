import React from 'react';
import { SUBJECT_STATUS } from '../../constants/timeline';
import { LESSON_TYPE, LESSON_TYPE_LABELS } from '../../constants/lessonTypes';
import { SUBJECT_CARD_TEXTS } from '../../constants/componentTexts';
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

const getTitle = (subject) => subject.subject || subject.content_raw || subject.content;

const getTypeLabel = (subject) => {
    if (subject.lessonType && subject.lessonType !== LESSON_TYPE.UNKNOWN) {
        return LESSON_TYPE_LABELS[subject.lessonType];
    }
    return subject.type;
};

const getJointLabel = (subject) => {
    if (!subject.isJoint) return null;
    const groups = (subject.jointGroups || []).join(', ');
    return groups ? `${SUBJECT_CARD_TEXTS.JOINT_LABEL} • ${groups}` : SUBJECT_CARD_TEXTS.JOINT_LABEL;
};

const SubjectCard = ({ subject, status, isLast }) => {
    const [startTime, endTime] = subject.time.split('-');
    const title = getTitle(subject);
    const typeLabel = getTypeLabel(subject);
    const jointLabel = getJointLabel(subject);
    const pairLabel = subject.pairNumber ? `${subject.pairNumber} ${SUBJECT_CARD_TEXTS.PAIR_LABEL}` : null;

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
                    <p className={styles.content}>{title}</p>
                    {(pairLabel || subject.topic || typeLabel || jointLabel) && (
                        <div className={styles.badges}>
                            {pairLabel && <span className={styles.type}>{pairLabel}</span>}
                            {subject.topic && <span className={styles.type}>{subject.topic}</span>}
                            {typeLabel && <span className={styles.type}>{typeLabel}</span>}
                            {jointLabel && <span className={`${styles.type} ${styles.joint}`}>{jointLabel}</span>}
                        </div>
                    )}
                    {subject.teacher && <p className={styles.teacher}>{subject.teacher}</p>}
                    {subject.classroom && <p className={styles.classroom}>{subject.classroom}</p>}
                </div>
            </div>
        </div>
    );
};

export default SubjectCard;
