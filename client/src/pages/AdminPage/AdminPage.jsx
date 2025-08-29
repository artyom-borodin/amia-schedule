import React from 'react';
import { useLocalStorage } from '../../app/hooks/useLocalStorage';
import { ADMIN_ACCESS_KEY } from '../../app/constants/storageKeys';
import AdminLogin from '../../features/admin/components/AdminLogin/AdminLogin';
import AdminDashboard from '../../features/admin/components/AdminDashboard/AdminDashboard';

function AdminPage() {
    const [adminSession, setAdminSession] = useLocalStorage(ADMIN_ACCESS_KEY, null);

    const handleLogout = () => {
        setAdminSession(null);
    };

    return (
        <div className="card">
            {adminSession ? (
                <AdminDashboard adminSession={adminSession} onLogout={handleLogout} />
            ) : (
                <AdminLogin onLogin={setAdminSession} />
            )}
        </div>
    );
}

export default AdminPage;