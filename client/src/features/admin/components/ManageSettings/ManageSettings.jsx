import React, { useState, useEffect, useCallback } from 'react';
import { publicApi, adminApi } from '../../../../app/services/api';
import { MESSAGE_TYPES } from '../../constants/messageTypes';
import styles from './ManageSettings.module.css';

const ManageSettings = () => {
    const [disclaimers, setDisclaimers] = useState({ student: '', teacher: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const fetchDisclaimers = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await publicApi.getDisclaimers();
            setDisclaimers(res.data.data);
        } catch (error) {
            setMessage({ text: 'Не удалось загрузить текущие настройки.', type: MESSAGE_TYPES.ERROR });
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDisclaimers();
    }, [fetchDisclaimers]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDisclaimers(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ text: '', type: '' });
        try {
            const res = await adminApi.updateDisclaimers(disclaimers);
            setMessage({ text: res.data.message, type: MESSAGE_TYPES.SUCCESS });
        } catch (error) {
            const errorText = error.response?.data?.error || 'Произошла неизвестная ошибка.';
            setMessage({ text: `Ошибка: ${errorText}`, type: MESSAGE_TYPES.ERROR });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <h3>Управление поясняющими надписями</h3>
            <p className={styles.description}>
                Эти тексты отображаются на главной странице расписания под селекторами даты.
            </p>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="student-disclaimer">Надпись для расписания обучающихся:</label>
                    <textarea
                        id="student-disclaimer"
                        name="student"
                        value={disclaimers.student}
                        onChange={handleChange}
                        disabled={isLoading}
                        rows="3"
                        required
                    />
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="teacher-disclaimer">Надпись для расписания преподавателей:</label>
                    <textarea
                        id="teacher-disclaimer"
                        name="teacher"
                        value={disclaimers.teacher}
                        onChange={handleChange}
                        disabled={isLoading}
                        rows="3"
                        required
                    />
                </div>

                <button type="submit" className="primary" disabled={isLoading}>
                    {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
                </button>
            </form>
            {message.text && <p className={`${styles.message} ${styles[message.type]}`}>{message.text}</p>}
        </div>
    );
};

export default ManageSettings;