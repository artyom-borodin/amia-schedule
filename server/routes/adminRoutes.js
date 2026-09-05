const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminService = require('../services/adminService');

router.post('/auth/login', adminService.loginAdmin);

router.post('/admins', auth({ superAdminOnly: true }), adminService.createAdmin);
router.get('/admins', auth({ superAdminOnly: true }), adminService.getAllAdmins);
router.delete('/admins/:id', auth({ superAdminOnly: true }), adminService.deleteAdmin);
router.put('/admins/:id', auth({ superAdminOnly: true }), adminService.updateAdmin);
router.get('/admins/:id/permissions', auth({ superAdminOnly: true }), adminService.getAdminPermissions);
router.put('/admins/:id/permissions', auth({ superAdminOnly: true }), adminService.updateAdminPermissions);

const PERMISSIONS = {
    faculties: 'MANAGE_FACULTIES',
    courses: 'MANAGE_COURSES',
    departments: 'MANAGE_DEPARTMENTS',
    schedules: 'UPLOAD_SCHEDULE',
    settings: 'MANAGE_SETTINGS'
};

router.post('/faculties', auth({ requiredPermissions: [PERMISSIONS.faculties] }), adminService.addFaculty);
router.delete('/faculties/:id', auth({ requiredPermissions: [PERMISSIONS.faculties] }), adminService.deleteEntity('faculties'));

router.post('/courses', auth({ requiredPermissions: [PERMISSIONS.courses] }), adminService.addCourse);
router.delete('/courses/:id', auth({ requiredPermissions: [PERMISSIONS.courses] }), adminService.deleteEntity('courses'));
router.get('/courses/:id/schedule-meta', auth(), adminService.getCourseScheduleMeta);

router.post('/departments', auth({ requiredPermissions: [PERMISSIONS.departments] }), adminService.addDepartment);
router.delete('/departments/:id', auth({ requiredPermissions: [PERMISSIONS.departments] }), adminService.deleteEntity('departments'));
router.get('/departments/:id/schedule-meta', auth(), adminService.getDepartmentScheduleMeta);

router.post('/schedules/upload-student', auth({ requiredPermissions: [PERMISSIONS.schedules] }), adminService.uploadStudentSchedule);
router.post('/schedules/sync-teacher', auth({ requiredPermissions: [PERMISSIONS.schedules] }), adminService.syncTeacherSchedule);
router.get('/schedules/url/:type/:id', auth({ requiredPermissions: [PERMISSIONS.schedules] }), adminService.getScheduleUrl);

router.put('/settings/disclaimers', auth({ requiredPermissions: [PERMISSIONS.settings] }), adminService.updateDisclaimers);

module.exports = router;