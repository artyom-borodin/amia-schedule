import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../../../app/services/api';
import { ALL_PERMISSIONS } from '../../constants/permissions';
import { CloseIcon } from '../../../../components/icons';
import { ALERT_MESSAGES, CONFIRMATION_MESSAGES } from '../../constants/messages';
import { MANAGE_ADMINS_TEXTS } from '../../constants/componentTexts';
import styles from './ManageAdmins.module.css';

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([]);
    const [selectedAdmin, setSelectedAdmin] = useState(null);
    const [permissions, setPermissions] = useState(new Set());
    const [description, setDescription] = useState('');

    const fetchAdmins = useCallback(async () => {
        try {
            const res = await adminApi.getAdmins();
            setAdmins(res.data.data);
        } catch (error) {
            alert(ALERT_MESSAGES.ADMIN_LIST_LOAD_FAILED);
        }
    }, []);

    useEffect(() => {
        fetchAdmins();
    }, [fetchAdmins]);

    const handleCreateAdmin = async () => {
        if (window.confirm(CONFIRMATION_MESSAGES.CREATE_ADMIN)) {
            try {
                const res = await adminApi.createAdmin();
                alert(`${ALERT_MESSAGES.ADMIN_CREATED_SUCCESS} ${res.data.data.accessKey}`);
                fetchAdmins();
            } catch (error) {
                alert(ALERT_MESSAGES.ADMIN_CREATE_FAILED);
            }
        }
    };

    const handleDeleteAdmin = async (id) => {
        if (window.confirm(CONFIRMATION_MESSAGES.DELETE_ADMIN)) {
            try {
                await adminApi.deleteAdmin(id);
                fetchAdmins();
                if (selectedAdmin?.id === id) setSelectedAdmin(null);
            } catch (error) {
                alert(ALERT_MESSAGES.ADMIN_DELETE_FAILED);
            }
        }
    };

    const handleSelectAdmin = async (admin) => {
        setSelectedAdmin(admin);
        setDescription(admin.description || '');
        try {
            const res = await adminApi.getAdminPermissions(admin.id);
            setPermissions(new Set(res.data.data));
        } catch (error) {
            alert(ALERT_MESSAGES.PERMISSIONS_LOAD_FAILED);
        }
    };

    const handlePermissionChange = (permission, isChecked) => {
        const newPermissions = new Set(permissions);
        isChecked ? newPermissions.add(permission) : newPermissions.delete(permission);
        setPermissions(newPermissions);
    };

    const handleSave = async () => {
        if (!selectedAdmin) return;
        try {
            await adminApi.updateAdminPermissions(selectedAdmin.id, Array.from(permissions));
            await adminApi.updateAdmin(selectedAdmin.id, description);
            
            setAdmins(admins.map(admin => 
                admin.id === selectedAdmin.id ? { ...admin, description } : admin
            ));

            alert(ALERT_MESSAGES.DATA_SAVE_SUCCESS);
        } catch (error) {
            alert(ALERT_MESSAGES.DATA_SAVE_FAILED);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>{MANAGE_ADMINS_TEXTS.MAIN_TITLE}</h3>
                <button onClick={handleCreateAdmin} className="primary">{MANAGE_ADMINS_TEXTS.CREATE_BUTTON}</button>
            </div>
            <div className={styles.layout}>
                <div className={styles.listPanel}>
                    <h4>{MANAGE_ADMINS_TEXTS.LIST_TITLE}</h4>
                    <ul>
                        {admins.map(admin => (
                            <li 
                                key={admin.id} 
                                className={selectedAdmin?.id === admin.id ? styles.selected : ''}
                                onClick={() => handleSelectAdmin(admin)}
                            >
                                <div className={styles.adminInfo}>
                                    <span className={styles.adminId}>ID: {admin.id}</span>
                                    <span className={styles.adminDescription}>{admin.description || MANAGE_ADMINS_TEXTS.NO_DESCRIPTION}</span>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteAdmin(admin.id); }} className={styles.deleteBtn}>
                                    <CloseIcon />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className={styles.editorPanel}>
                    <h4>{MANAGE_ADMINS_TEXTS.EDITOR_TITLE}</h4>
                    {selectedAdmin ? (
                        <div>
                            <p>{MANAGE_ADMINS_TEXTS.EDITING_LABEL} <strong>{selectedAdmin.accessKey}</strong></p>
                            
                            <div className={styles.formGroup}>
                                <label htmlFor="admin-description">{MANAGE_ADMINS_TEXTS.DESCRIPTION_LABEL}</label>
                                <input
                                    id="admin-description"
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder={MANAGE_ADMINS_TEXTS.DESCRIPTION_PLACEHOLDER}
                                />
                            </div>

                            <h5>{MANAGE_ADMINS_TEXTS.PERMISSIONS_TITLE}</h5>
                            <div className={styles.permissionsGrid}>
                                {ALL_PERMISSIONS.map(p => (
                                    <label key={p} className={styles.permissionLabel}>
                                        <input
                                            type="checkbox"
                                            checked={permissions.has(p)}
                                            onChange={(e) => handlePermissionChange(p, e.target.checked)}
                                        />
                                        <span>{p}</span>
                                    </label>
                                ))}
                            </div>
                            <button onClick={handleSave} className="primary">{MANAGE_ADMINS_TEXTS.SAVE_BUTTON}</button>
                        </div>
                    ) : (
                        <p className={styles.placeholder}>{MANAGE_ADMINS_TEXTS.PLACEHOLDER}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageAdmins;