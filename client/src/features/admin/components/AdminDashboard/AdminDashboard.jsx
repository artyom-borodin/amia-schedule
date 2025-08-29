import React, { useState, useMemo } from 'react';
import { isSuperAdmin } from '../../utils/auth';
import { TABS, TABS_CONFIG, TAB_PERMISSIONS } from '../../constants/dashboardTabs.jsx';
import { ADMIN_DASHBOARD_TEXTS } from '../../constants/componentTexts';
import styles from './AdminDashboard.module.css';

const AdminDashboard = ({ adminSession, onLogout }) => {
    const availableTabs = useMemo(() => {
        return TABS_CONFIG.filter(tab => {
            if (isSuperAdmin(adminSession)) return true;
            if (tab.id === TABS.ADMINS) return false;
            const requiredPermissions = TAB_PERMISSIONS[tab.id];
            const userPermissions = new Set(adminSession.permissions || []);
            return requiredPermissions.some(p => userPermissions.has(p));
        });
    }, [adminSession]);

    const [activeTab, setActiveTab] = useState(availableTabs.length > 0 ? availableTabs[0].id : null);

    const currentActiveTab = availableTabs.find(tab => tab.id === activeTab) 
        ? activeTab 
        : (availableTabs.length > 0 ? availableTabs[0].id : null);

    const ActiveComponent = TABS_CONFIG.find(tab => tab.id === currentActiveTab)?.component;

    return (
        <div className={styles.dashboard}>
            <div className={styles.header}>
                <p>{ADMIN_DASHBOARD_TEXTS.ACCESS_KEY_LABEL} <code>{adminSession.key}</code></p>
                <button onClick={onLogout}>{ADMIN_DASHBOARD_TEXTS.LOGOUT_BUTTON}</button>
            </div>
            
            {availableTabs.length > 0 ? (
                <>
                    <nav className={styles.tabs}>
                        {availableTabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`${styles.tabButton} ${currentActiveTab === tab.id ? styles.active : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>

                    <div className={styles.tabContent}>
                        {}
                        {ActiveComponent && <ActiveComponent adminSession={adminSession} />}
                    </div>
                </>
            ) : (
                <div className={styles.tabContent}>
                    <p>{ADMIN_DASHBOARD_TEXTS.NO_PERMISSIONS_MESSAGE}</p>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;