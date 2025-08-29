import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { publicApi, adminApi } from '../../../../app/services/api';
import { ENTITY_TYPES } from '../../constants/entityTypes';
import { ALERT_MESSAGES, CONFIRMATION_MESSAGES } from '../../constants/messages';
import { MANAGE_STRUCTURE_TEXTS, ENTITY_SECTION_TEXTS } from '../../constants/componentTexts';
import { FETCH_MESSAGES } from '../../../../app/constants/developerMessages';
import EntitySection from '../EntitySection/EntitySection';
import styles from './ManageStructure.module.css';
import { isSuperAdmin } from '../../utils/auth';
import { PERMISSIONS } from '../../constants/permissions';

const ManageStructure = ({ adminSession }) => {
    const [data, setData] = useState({ faculties: [], courses: [], departments: [] });
    const [inputs, setInputs] = useState({
        facultyName: '', courseName: '', departmentName: '',
        selectedFaculty: ''
    });

    const userPermissions = new Set(adminSession.permissions || []);
    const can = (permission) => isSuperAdmin(adminSession) || userPermissions.has(permission);

    const fetchData = useCallback(async () => {
        try {
            const [faculties, departments, courses] = await Promise.all([
                publicApi.getFaculties(),
                publicApi.getDepartments(),
                publicApi.getCourses(),
            ]);
            setData({
                faculties: faculties.data.data,
                departments: departments.data.data,
                courses: courses.data.data,
            });
        } catch (error) {
            console.error(FETCH_MESSAGES.STRUCTURE_DATA_FAILED, error);
            alert(ALERT_MESSAGES.STRUCTURE_DATA_LOAD_FAILED);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInputs(prev => ({ ...prev, [name]: value }));
    };

    const handleAdd = async (e, entityType) => {
        e.preventDefault();
        try {
            switch (entityType) {
                case ENTITY_TYPES.FACULTIES:
                    await adminApi.addFaculty(inputs.facultyName);
                    setInputs(p => ({ ...p, facultyName: '' }));
                    break;
                case ENTITY_TYPES.DEPARTMENTS:
                    await adminApi.addDepartment(inputs.departmentName);
                    setInputs(p => ({ ...p, departmentName: '' }));
                    break;
                case ENTITY_TYPES.COURSES:
                    await adminApi.addCourse(inputs.courseName, inputs.selectedFaculty);
                    setInputs(p => ({ ...p, courseName: '' }));
                    break;
                default: break;
            }
            fetchData();
        } catch (error) {
            alert(`${ALERT_MESSAGES.ADD_ENTITY_FAILED_PREFIX} ${error.response?.data?.error || error.message}`);
        }
    };

    const handleDelete = async (entityType, id) => {
        if (window.confirm(CONFIRMATION_MESSAGES.DELETE_ENTITY)) {
            try {
                await adminApi.deleteEntity(entityType, id);
                fetchData();
            } catch (error) {
                alert(`${ALERT_MESSAGES.DELETE_ENTITY_FAILED_PREFIX} ${error.response?.data?.error || error.message}`);
            }
        }
    };

    const filteredCourses = useMemo(() => {
        if (!inputs.selectedFaculty) {
            return [];
        }
        return data.courses.filter(course => course.facultyId === parseInt(inputs.selectedFaculty, 10));
    }, [data.courses, inputs.selectedFaculty]);

    return (
        <div className={styles.container}>
            <h3>{MANAGE_STRUCTURE_TEXTS.MAIN_TITLE}</h3>
            <div className={styles.grid}>
                {can(PERMISSIONS.MANAGE_FACULTIES) && (
                    <EntitySection title={MANAGE_STRUCTURE_TEXTS.FACULTIES_TITLE} items={data.faculties} onAdd={(e) => handleAdd(e, ENTITY_TYPES.FACULTIES)} onDelete={(id) => handleDelete(ENTITY_TYPES.FACULTIES, id)}>
                        <p className={styles.instruction}>{MANAGE_STRUCTURE_TEXTS.FACULTY_INSTRUCTION}</p>
                        <input type="text" name="facultyName" value={inputs.facultyName} onChange={handleInputChange} placeholder={MANAGE_STRUCTURE_TEXTS.FACULTY_PLACEHOLDER} required />
                    </EntitySection>
                )}

                {can(PERMISSIONS.MANAGE_DEPARTMENTS) && (
                    <EntitySection title={MANAGE_STRUCTURE_TEXTS.DEPARTMENTS_TITLE} items={data.departments} onAdd={(e) => handleAdd(e, ENTITY_TYPES.DEPARTMENTS)} onDelete={(id) => handleDelete(ENTITY_TYPES.DEPARTMENTS, id)}>
                        <p className={styles.instruction}>{MANAGE_STRUCTURE_TEXTS.DEPARTMENT_INSTRUCTION}</p>
                        <input type="text" name="departmentName" value={inputs.departmentName} onChange={handleInputChange} placeholder={MANAGE_STRUCTURE_TEXTS.DEPARTMENT_PLACEHOLDER} required />
                    </EntitySection>
                )}

                {can(PERMISSIONS.MANAGE_COURSES) && (
                    <EntitySection
                        title={MANAGE_STRUCTURE_TEXTS.COURSES_TITLE}
                        items={filteredCourses}
                        onAdd={(e) => handleAdd(e, ENTITY_TYPES.COURSES)}
                        onDelete={(id) => handleDelete(ENTITY_TYPES.COURSES, id)}
                        emptyListText={
                            inputs.selectedFaculty
                                ? ENTITY_SECTION_TEXTS.EMPTY_LIST
                                : MANAGE_STRUCTURE_TEXTS.SELECT_FACULTY_FOR_COURSES
                        }
                    >
                        <select name="selectedFaculty" value={inputs.selectedFaculty} onChange={handleInputChange} required>
                            <option value="">{MANAGE_STRUCTURE_TEXTS.SELECT_FACULTY_PLACEHOLDER}</option>
                            {data.faculties.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                        <p className={styles.instruction}>{MANAGE_STRUCTURE_TEXTS.COURSE_INSTRUCTION}</p>
                        <input type="text" name="courseName" value={inputs.courseName} onChange={handleInputChange} placeholder={MANAGE_STRUCTURE_TEXTS.COURSE_PLACEHOLDER} required />
                    </EntitySection>
                )}
            </div>
        </div>
    );
};

export default ManageStructure;