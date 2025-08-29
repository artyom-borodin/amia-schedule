import React, { useState } from 'react';
import StudentScheduleManager from '../ScheduleManager/StudentScheduleManager';
import TeacherScheduleManager from '../ScheduleManager/TeacherScheduleManager';
import { UPLOAD_TYPES } from '../../constants/uploadTypes';
import { UPLOAD_SCHEDULE_TEXTS } from '../../constants/componentTexts';
import styles from './UploadSchedule.module.css';

const UploadSchedule = () => {
    const [uploadType, setUploadType] = useState(UPLOAD_TYPES.STUDENT);

    return (
        <div className={styles.container}>
            <h3>{UPLOAD_SCHEDULE_TEXTS.MAIN_TITLE}</h3>
            
            <div className={styles.toggle}>
                <button 
                    className={uploadType === UPLOAD_TYPES.STUDENT ? styles.active : ''}
                    onClick={() => setUploadType(UPLOAD_TYPES.STUDENT)}
                >
                    {UPLOAD_SCHEDULE_TEXTS.STUDENT_TOGGLE}
                </button>
                <button 
                    className={uploadType === UPLOAD_TYPES.TEACHER ? styles.active : ''}
                    onClick={() => setUploadType(UPLOAD_TYPES.TEACHER)}
                >
                    {UPLOAD_SCHEDULE_TEXTS.TEACHER_TOGGLE}
                </button>
            </div>

            <div className={styles.managerWrapper}>
                {uploadType === UPLOAD_TYPES.STUDENT ? <StudentScheduleManager /> : <TeacherScheduleManager />}
            </div>
        </div>
    );
};

export default UploadSchedule;