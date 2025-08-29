import React, { useState } from 'react';
import { adminApi } from '../../../../app/services/api';
import { ADMIN_LOGIN_TEXTS } from '../../constants/componentTexts';
import { ALERT_MESSAGES } from '../../constants/messages';
import styles from './AdminLogin.module.css';

const AdminLogin = ({ onLogin }) => {
    const [key, setKey] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedKey = key.trim();
        if (!trimmedKey) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await adminApi.login(trimmedKey);
            const { isSuperAdmin, permissions } = response.data.data;
            onLogin({ key: trimmedKey, isSuperAdmin, permissions });
        } catch (err) {
            const errorMessage = err.response?.data?.error || ALERT_MESSAGES.LOGIN_FAILED_DEFAULT;
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.loginContainer}>
            <h3>{ADMIN_LOGIN_TEXTS.TITLE}</h3>
            <form onSubmit={handleSubmit} className={styles.loginForm}>
                <div className={styles.formGroup}>
                    <input
                        id="admin-key"
                        type="text"
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        placeholder={ADMIN_LOGIN_TEXTS.PLACEHOLDER}
                        disabled={isLoading}
                        required
                    />
                </div>
                {error && <p className={styles.errorMessage}>{error}</p>}
                <button type="submit" className="primary" disabled={isLoading}>
                    {isLoading ? ADMIN_LOGIN_TEXTS.SUBMIT_BUTTON_LOADING : ADMIN_LOGIN_TEXTS.SUBMIT_BUTTON}
                </button>
            </form>
        </div>
    );
};

export default AdminLogin;