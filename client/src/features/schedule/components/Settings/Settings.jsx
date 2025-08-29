import React, { useState } from 'react';
import ScheduleSelector from '../ScheduleSelector/ScheduleSelector';
import { ChevronDownIcon, ChevronUpIcon } from '../../../../components/icons';
import { SETTINGS_TEXTS } from '../../constants/componentTexts';
import styles from './Settings.module.css';

const Settings = ({ settings, setSettings }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className={styles.settingsBlock}>
            <h2 className={styles.header} onClick={() => setIsCollapsed(!isCollapsed)}>
                <span>{SETTINGS_TEXTS.TITLE}</span>
                {isCollapsed ? <ChevronDownIcon /> : <ChevronUpIcon />}
            </h2>
            {!isCollapsed && (
                <div className={styles.content}>
                    <ScheduleSelector settings={settings} onSettingsChange={setSettings} />
                </div>
            )}
        </div>
    );
};

export default Settings;