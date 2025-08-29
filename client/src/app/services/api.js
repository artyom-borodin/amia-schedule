import axios from 'axios';
import { formatDateForApi } from '../utils/dateUtils';
import { ADMIN_ACCESS_KEY } from '../constants/storageKeys';
import { API_HEADERS, CONTENT_TYPES, API_ENDPOINTS } from '../constants/apiConstants';
import { API_MESSAGES } from '../constants/developerMessages';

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
    getSchedule: (targetType, targetId, date) => {
        const formattedDate = formatDateForApi(date);
        if (!formattedDate) {
            return Promise.reject(new Error(API_MESSAGES.INVALID_DATE));
        }
        return publicApiClient.get(`${API_ENDPOINTS.SCHEDULE}?targetType=${targetType}&targetId=${targetId}&date=${formattedDate}`);
    },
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

    syncStudentSchedule: (facultyId, courseId, url) =>
        adminApiClient.post(API_ENDPOINTS.ADMIN_SYNC_STUDENT_SCHEDULE, { facultyId, courseId, url }),

    uploadTeacherSchedule: (departmentId, file) => {
        const formData = new FormData();
        formData.append('departmentId', departmentId);
        formData.append('scheduleFile', file);
        return adminApiClient.post(API_ENDPOINTS.ADMIN_UPLOAD_TEACHER_SCHEDULE, formData, {
            headers: { [API_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.MULTIPART_FORM_DATA }
        });
    },

    getCourseScheduleMeta: (courseId) =>
        adminApiClient.get(API_ENDPOINTS.ADMIN_COURSE_SCHEDULE_META(courseId)),

    getDepartmentScheduleMeta: (departmentId) =>
        adminApiClient.get(API_ENDPOINTS.ADMIN_DEPARTMENT_SCHEDULE_META(departmentId)),

    getAdmins: () => adminApiClient.get(API_ENDPOINTS.ADMINS),
    createAdmin: () => adminApiClient.post(API_ENDPOINTS.ADMINS),
    deleteAdmin: (id) => adminApiClient.delete(API_ENDPOINTS.ADMIN_BY_ID(id)),
    getAdminPermissions: (id) => adminApiClient.get(API_ENDPOINTS.ADMIN_PERMISSIONS(id)),
    updateAdminPermissions: (id, permissions) => adminApiClient.put(API_ENDPOINTS.ADMIN_PERMISSIONS(id), { permissions }),
};