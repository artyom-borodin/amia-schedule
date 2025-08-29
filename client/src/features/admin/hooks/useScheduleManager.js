import { useState, useEffect, useCallback } from 'react';
import { MESSAGE_TYPES } from '../constants/messageTypes';
import { FETCH_MESSAGES } from '../../../app/constants/developerMessages';

export const useScheduleManager = (selectedEntityId, getMetaApiCall, successMessage, errorMessage) => {
    const [lastUpdated, setLastUpdated] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const fetchUpdateStatus = useCallback(async () => {
        if (!selectedEntityId) {
            setLastUpdated(null);
            return;
        }
        try {
            const res = await getMetaApiCall(selectedEntityId);
            setLastUpdated(res.data.data.lastUpdated);
        } catch (error) {
            console.error(FETCH_MESSAGES.SCHEDULE_META_FAILED, error);
            setLastUpdated(null);
        }
    }, [selectedEntityId, getMetaApiCall]);

    useEffect(() => {
        fetchUpdateStatus();
    }, [fetchUpdateStatus]);

    const handleFormSubmit = async (submitAction) => {
        setIsLoading(true);
        setMessage({ text: successMessage.STARTED, type: MESSAGE_TYPES.INFO });

        try {
            const response = await submitAction();
            setMessage({ text: response.data.message, type: MESSAGE_TYPES.SUCCESS });
            await fetchUpdateStatus();
        } catch (error) {
            const errorText = error.response?.data?.error || errorMessage.UNKNOWN_ERROR;
            setMessage({ text: `${errorMessage.ERROR_PREFIX}${errorText}`, type: MESSAGE_TYPES.ERROR });
        } finally {
            setIsLoading(false);
        }
    };

    return { lastUpdated, isLoading, message, handleFormSubmit };
};