import React, { useState, useEffect } from 'react';
import { publicApi } from '../../../../app/services/api';
import { SCHEDULE_TYPES } from '../../constants/scheduleTypes';
import { SCHEDULE_SELECTOR_TEXTS } from '../../constants/componentTexts';
import ComboBox from '../../../../components/ComboBox/ComboBox';
import styles from './ScheduleSelector.module.css';

const TYPE_ITEMS = [
    { id: SCHEDULE_TYPES.STUDENT, name: SCHEDULE_SELECTOR_TEXTS.TYPE_STUDENT },
    { id: SCHEDULE_TYPES.TEACHER, name: SCHEDULE_SELECTOR_TEXTS.TYPE_TEACHER },
];

const ScheduleSelector = ({ settings, onSettingsChange }) => {
    const [data, setData] = useState({
        groups: [],
        departments: [], teachers: [],
    });

    useEffect(() => {
        publicApi.getGroups()
            .then(res => setData(prev => ({ ...prev, groups: Array.isArray(res?.data?.data) ? res.data.data : [] })))
            .catch(error => console.error('Failed to load groups:', error));
        publicApi.getDepartments()
            .then(res => setData(prev => ({ ...prev, departments: Array.isArray(res?.data?.data) ? res.data.data : [] })))
            .catch(error => console.error('Failed to load departments:', error));
    }, []);

    useEffect(() => {
        if (settings.departmentId) {
            publicApi.getTeachers(settings.departmentId)
                .then(res => setData(prev => ({ ...prev, teachers: Array.isArray(res?.data?.data) ? res.data.data : [] })))
                .catch(error => {
                    console.error('Failed to load teachers:', error);
                    setData(prev => ({ ...prev, teachers: [] }));
                });
        } else {
            setData(prev => ({ ...prev, teachers: [] }));
        }
    }, [settings.departmentId]);

    const handleTypeSelect = (id) => {
        if (!id || id === settings.type) return;
        onSettingsChange({ type: id });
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
                <label htmlFor="type-combo">{SCHEDULE_SELECTOR_TEXTS.SHOW_SCHEDULE_LABEL}</label>
                <ComboBox
                    id="type-combo"
                    value={settings.type || SCHEDULE_TYPES.STUDENT}
                    items={TYPE_ITEMS}
                    onSelect={handleTypeSelect}
                    placeholder={SCHEDULE_SELECTOR_TEXTS.PLACEHOLDER_TYPE}
                />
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
