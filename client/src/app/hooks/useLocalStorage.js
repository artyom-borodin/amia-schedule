import { useState, useEffect } from 'react';
import { LOCAL_STORAGE_MESSAGES } from '../constants/developerMessages';

function getStorageValue(key, defaultValue) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : defaultValue;
    } catch (error) {
        console.error(LOCAL_STORAGE_MESSAGES.READ_ERROR(key, error));
        return defaultValue;
    }
}

export const useLocalStorage = (key, defaultValue) => {
    const [value, setValue] = useState(() => {
        return getStorageValue(key, defaultValue);
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error)
        {
            console.error(LOCAL_STORAGE_MESSAGES.SET_ERROR(key, error));
        }
    }, [key, value]);

    return [value, setValue];
};