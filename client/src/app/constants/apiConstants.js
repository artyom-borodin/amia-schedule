export const TARGET_TYPE = {
    GROUP: 'group',
    TEACHER: 'teacher',
};

export const API_HEADERS = {
    ACCESS_KEY: 'x-access-key',
    CONTENT_TYPE: 'Content-Type',
};

export const CONTENT_TYPES = {
    MULTIPART_FORM_DATA: 'multipart/form-data',
};

export const API_ENDPOINTS = {
    FACULTIES: '/faculties',
    COURSES: '/courses',
    GROUPS: '/groups',
    DEPARTMENTS: '/departments',
    TEACHERS: '/teachers',
    SCHEDULE: '/schedule',

    ADMIN_LOGIN: '/auth/login',
    ADMIN_FACULTIES: '/faculties',
    ADMIN_COURSES: '/courses',
    ADMIN_DEPARTMENTS: '/departments',
    ADMIN_SYNC_TEACHER_SCHEDULE: '/schedules/sync-teacher',
    ADMIN_UPLOAD_STUDENT_SCHEDULE: '/schedules/upload-student',
    ADMIN_COURSE_SCHEDULE_META: (courseId) => `/courses/${courseId}/schedule-meta`,
    ADMIN_DEPARTMENT_SCHEDULE_META: (departmentId) => `/departments/${departmentId}/schedule-meta`,
    ADMIN_SCHEDULE_URL: (type, id) => `/schedules/url/${type}/${id}`,
    ADMINS: '/admins',
    ADMIN_PERMISSIONS: (id) => `/admins/${id}/permissions`,
    ADMIN_ENTITY: (entityType, id) => `/${entityType}/${id}`,
    ADMIN_BY_ID: (id) => `/admins/${id}`,
    SETTINGS_DISCLAIMERS: '/settings/disclaimers',
    ADMIN_SETTINGS_DISCLAIMERS: '/settings/disclaimers',
};