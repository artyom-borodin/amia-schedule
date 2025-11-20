import React from 'react';
import ManageStructure from '../components/ManageStructure/ManageStructure';
import UploadSchedule from '../components/UploadSchedule/UploadSchedule';
import ManageAdmins from '../components/ManageAdmins/ManageAdmins';
import ManageSettings from '../components/ManageSettings/ManageSettings';
import { DASHBOARD_TABS_TEXTS } from './componentTexts';
import { PERMISSIONS } from './permissions';

export const TABS = {
    STRUCTURE: 'structure',
    SCHEDULES: 'schedules',
    SETTINGS: 'settings',
    ADMINS: 'admins',
};

export const TABS_CONFIG = [
    { id: TABS.STRUCTURE, label: DASHBOARD_TABS_TEXTS.STRUCTURE, component: ManageStructure },
    { id: TABS.SCHEDULES, label: DASHBOARD_TABS_TEXTS.SCHEDULES, component: UploadSchedule },
    { id: TABS.SETTINGS, label: DASHBOARD_TABS_TEXTS.SETTINGS, component: ManageSettings },
    { id: TABS.ADMINS, label: DASHBOARD_TABS_TEXTS.ADMINS, component: ManageAdmins },
];

export const TAB_PERMISSIONS = {
    [TABS.STRUCTURE]: [
        PERMISSIONS.MANAGE_FACULTIES,
        PERMISSIONS.MANAGE_COURSES,
        PERMISSIONS.MANAGE_DEPARTMENTS,
    ],
    [TABS.SCHEDULES]: [PERMISSIONS.UPLOAD_SCHEDULE],
    [TABS.SETTINGS]: [PERMISSIONS.MANAGE_SETTINGS],
    [TABS.ADMINS]: [],
};