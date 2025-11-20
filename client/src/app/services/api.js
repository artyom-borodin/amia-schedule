import axios from 'axios';
import { formatDateForApi, getWeekRange } from '../utils/dateUtils';
import { ADMIN_ACCESS_KEY } from '../constants/storageKeys';
import { API_HEADERS, API_ENDPOINTS } from '../constants/apiConstants';
import { API_MESSAGES } from '../constants/developerMessages';
import { VIEW_MODES } from '../../features/schedule/constants/viewModes';

const BASE_URL = '/api';

const publicApiClient = axios.create({
    baseURL: BASE_URL,
});

export const publicApi = {
    getFaculties: () => publicApiClient.get(API_ENDPOINTS.FACULTIES),
    getCourses: (facultyId) => publicApiClient.get(`${API_ENDPOINTS.COURSES}${facultyId ? `?facultyId=${facultyId}` : ''}`),
    getGroups: (courseId) => publicApiClient.get(`${API_ENDPOINTS.GROUPS}${courseId ? `?courseId=${courseId}` : ''}`),
    getDepartments: () => publicApiClient.get(API_ENDPOINTS.DEPARTMENTS),
    getTeachers: (departmentId) => publicApiClient.get(`${API_ENDPOINTS.TEACHERS}${departmentId ? `?departmentId=${departmentId}` : ''}`),
    getSchedule: (targetType, targetId, date, viewMode = VIEW_MODES.DAY) => {
        if (!(date instanceof Date) || isNaN(date)) {
            return Promise.reject(new Error(API_MESSAGES.INVALID_DATE));
        }

        let params = `targetType=${targetType}&targetId=${targetId}`;
        if (viewMode === VIEW_MODES.WEEK) {
            const { start, end } = getWeekRange(date);
            params += `&startDate=${start}&endDate=${end}`;
        } else {
            const formattedDate = formatDateForApi(date);
            params += `&date=${formattedDate}`;
        }

        return publicApiClient.get(`${API_ENDPOINTS.SCHEDULE}?${params}`);
    },
    getDisclaimers: () => publicApiClient.get(API_ENDPOINTS.SETTINGS_DISCLAIMERS),
};

const adminApiClient = axios.create({
    baseURL: `${BASE_URL}/admin`,
});

adminApiClient.interceptors.request.use((config) => {
    try {
        const adminSessionItem = localStorage.getItem(ADMIN_ACCESS_KEY);
        if (adminSessionItem) {
            const adminSession = JSON.parse(adminSessionItem);
            if (adminSession && adminSession.key) {
                config.headers[API_HEADERS.ACCESS_KEY] = adminSession.key;
            }
        }
    } catch (error) {
        console.error(API_MESSAGES.ADMIN_KEY_PARSE_FAILED, error);
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

adminApiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLoginAttempt = error.config.url === API_ENDPOINTS.ADMIN_LOGIN;

        if (error.response && error.response.status === 401 && !isLoginAttempt) {
            localStorage.removeItem(ADMIN_ACCESS_KEY);
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

export const adminApi = {
    login: (accessKey) => adminApiClient.post(API_ENDPOINTS.ADMIN_LOGIN, { accessKey }),

    addFaculty: (name) => adminApiClient.post(API_ENDPOINTS.ADMIN_FACULTIES, { name }),
    addCourse: (name, facultyId) => adminApiClient.post(API_ENDPOINTS.ADMIN_COURSES, { name, facultyId }),
    addDepartment: (name) => adminApiClient.post(API_ENDPOINTS.ADMIN_DEPARTMENTS, { name }),
    deleteEntity: (entityType, id) => adminApiClient.delete(API_ENDPOINTS.ADMIN_ENTITY(entityType, id)),

    syncStudentSchedule: (facultyId, courseId, url, autoSyncEnabled) =>
        adminApiClient.post(API_ENDPOINTS.ADMIN_SYNC_STUDENT_SCHEDULE, { facultyId, courseId, url, autoSyncEnabled }),

    syncTeacherSchedule: (departmentId, url, autoSyncEnabled) =>
        adminApiClient.post(API_ENDPOINTS.ADMIN_SYNC_TEACHER_SCHEDULE, { departmentId, url, autoSyncEnabled }),

    getCourseScheduleMeta: (courseId) =>
        adminApiClient.get(API_ENDPOINTS.ADMIN_COURSE_SCHEDULE_META(courseId)),

    getDepartmentScheduleMeta: (departmentId) =>
        adminApiClient.get(API_ENDPOINTS.ADMIN_DEPARTMENT_SCHEDULE_META(departmentId)),
    
    getScheduleUrl: (type, id) =>
        adminApiClient.get(API_ENDPOINTS.ADMIN_SCHEDULE_URL(type, id)),

    getAdmins: () => adminApiClient.get(API_ENDPOINTS.ADMINS),
    createAdmin: () => adminApiClient.post(API_ENDPOINTS.ADMINS),
    deleteAdmin: (id) => adminApiClient.delete(API_ENDPOINTS.ADMIN_BY_ID(id)),
    updateAdmin: (id, description) => adminApiClient.put(API_ENDPOINTS.ADMIN_BY_ID(id), { description }),
    getAdminPermissions: (id) => adminApiClient.get(API_ENDPOINTS.ADMIN_PERMISSIONS(id)),
    updateAdminPermissions: (id, permissions) => adminApiClient.put(API_ENDPOINTS.ADMIN_PERMISSIONS(id), { permissions }),
    updateDisclaimers: (disclaimers) => adminApiClient.put(API_ENDPOINTS.ADMIN_SETTINGS_DISCLAIMERS, disclaimers),
};