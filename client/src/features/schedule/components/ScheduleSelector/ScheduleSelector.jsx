import React, { useState, useEffect } from 'react';
import { publicApi } from '../../../../app/services/api';
import { SCHEDULE_TYPES } from '../../constants/scheduleTypes';
import { SCHEDULE_SELECTOR_TEXTS } from '../../constants/componentTexts';
import ComboBox from '../../../../components/ComboBox/ComboBox';
import styles from './ScheduleSelector.module.css';

const ScheduleSelector = ({ settings, onSettingsChange }) => {
    const [data, setData] = useState({
        groups: [],
        departments: [], teachers: [],
    });

    useEffect(() => {
        publicApi.getGroups().then(res => setData(prev => ({ ...prev, groups: res.data.data })));
        publicApi.getDepartments().then(res => setData(prev => ({ ...prev, departments: res.data.data })));
    }, []);

    useEffect(() => {
        if (settings.departmentId) {
            publicApi.getTeachers(settings.departmentId).then(res => setData(prev => ({ ...prev, teachers: res.data.data })));
        } else {
            setData(prev => ({ ...prev, teachers: [] }));
        }
    }, [settings.departmentId]);

    const handleSettingChange = (e) => {
        const { name, value } = e.target;
        let newSettings = { ...settings, [name]: value || null };

        if (name === 'type') {
            newSettings = { type: value };
        }

        onSettingsChange(newSettings);
    };

    const handleComboSelect = (key) => (id) => {
        onSettingsChange({ ...settings, [key]: id });
    };

    const handleDepartmentSelect = (id) => {
        if (String(id) === String(settings.departmentId)) return;
        onSettingsChange({ ...settings, departmentId: id, teacherId: null });
    };

    return (
        <div className={styles.container}>
            <div className={styles.row}>
                <label>{SCHEDULE_SELECTOR_TEXTS.SHOW_SCHEDULE_LABEL}</label>
                <select name="type" value={settings.type || SCHEDULE_TYPES.STUDENT} onChange={handleSettingChange}>
                    <option value={SCHEDULE_TYPES.STUDENT}>{SCHEDULE_SELECTOR_TEXTS.TYPE_STUDENT}</option>
                    <option value={SCHEDULE_TYPES.TEACHER}>{SCHEDULE_SELECTOR_TEXTS.TYPE_TEACHER}</option>
                </select>
            </div>

            {settings.type === SCHEDULE_TYPES.STUDENT ? (
                <div className={styles.row}>
                    <label htmlFor="group-combo">{SCHEDULE_SELECTOR_TEXTS.GROUP_LABEL}</label>
                    <ComboBox
                        id="group-combo"
                        value={settings.groupId}
                        items={data.groups}
                        onSelect={handleComboSelect('groupId')}
                        placeholder={SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_GROUP}
                    />
                </div>
            ) : (
                <>
                    <div className={styles.row}>
                        <label htmlFor="department-combo">{SCHEDULE_SELECTOR_TEXTS.DEPARTMENT_LABEL}</label>
                        <ComboBox
                            id="department-combo"
                            value={settings.departmentId}
                            items={data.departments}
                            onSelect={handleDepartmentSelect}
                            placeholder={SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_DEPARTMENT}
                        />
                    </div>
                    <div className={styles.row}>
                        <label htmlFor="teacher-combo">{SCHEDULE_SELECTOR_TEXTS.TEACHER_LABEL}</label>
                        <ComboBox
                            id="teacher-combo"
                            value={settings.teacherId}
                            items={data.teachers}
                            onSelect={handleComboSelect('teacherId')}
                            placeholder={SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_TEACHER}
                            disabled={!settings.departmentId}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default ScheduleSelector;
