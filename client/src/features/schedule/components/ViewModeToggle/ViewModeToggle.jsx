import React from 'react';
import { VIEW_MODES } from '../../constants/viewModes';
import { VIEW_MODE_TOGGLE_TEXTS } from '../../constants/componentTexts';
import styles from './ViewModeToggle.module.css';

const ViewModeToggle = ({ currentMode, onModeChange }) => {
    return (
        <div className={styles.toggle}>
            <button
                className={currentMode === VIEW_MODES.DAY ? styles.active : ''}
                onClick={() => onModeChange(VIEW_MODES.DAY)}
            >
                {VIEW_MODE_TOGGLE_TEXTS.DAY}
            </button>
            <button
                className={currentMode === VIEW_MODES.WEEK ? styles.active : ''}
                onClick={() => onModeChange(VIEW_MODES.WEEK)}
            >
                {VIEW_MODE_TOGGLE_TEXTS.WEEK}
            </button>
        </div>
    );
};

export default ViewModeToggle;