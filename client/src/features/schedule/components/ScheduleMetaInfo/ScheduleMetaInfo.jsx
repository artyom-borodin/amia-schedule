import React from 'react';
import { formatDateTimeForDisplay } from '../../../../app/utils/dateUtils';
import { SCHEDULE_META_TEXTS } from '../../constants/componentTexts';
import styles from './ScheduleMetaInfo.module.css';

const ScheduleMetaInfo = ({ lastUpdated }) => {
    if (!lastUpdated) {
        return null;
    }

    const formattedDate = formatDateTimeForDisplay(lastUpdated);

    return (
        <div className={styles.metaInfo}>
            <p>
                {SCHEDULE_META_TEXTS.LAST_UPDATED_PREFIX} {formattedDate}
            </p>
        </div>
    );
};

export default ScheduleMetaInfo;