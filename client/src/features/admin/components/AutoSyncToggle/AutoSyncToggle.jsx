import React from 'react';
import { SCHEDULE_MANAGER_TEXTS } from '../../constants/componentTexts';
import styles from './AutoSyncToggle.module.css';

const AutoSyncToggle = ({ isChecked, onChange, isDisabled }) => {
    return (
        <div className={styles.formGroup}>
            <label className={styles.checkboxLabel}>
                <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={onChange}
                    disabled={isDisabled}
                />
                {SCHEDULE_MANAGER_TEXTS.AUTO_SYNC_LABEL}
            </label>
            <p className={styles.hint}>
                {SCHEDULE_MANAGER_TEXTS.AUTO_SYNC_HINT}
            </p>
        </div>
    );
};

export default AutoSyncToggle;