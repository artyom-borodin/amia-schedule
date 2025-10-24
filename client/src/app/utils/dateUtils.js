import { RU_LOCALE_STRING, DATETIME_DISPLAY_OPTIONS } from '../constants/localeConstants';

export const formatDateForApi = (date) => {
    if (!(date instanceof Date) || isNaN(date)) {
        return null;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const formatDateTimeForDisplay = (isoString) => {
    if (!isoString) return null;
    try {
        const date = new Date(isoString);
        if (isNaN(date)) return null;

        return date.toLocaleString(RU_LOCALE_STRING, DATETIME_DISPLAY_OPTIONS);
    } catch (error) {
        console.error(error);
        return null;
    }
};

export const getWeekRange = (date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return {
        start: formatDateForApi(start),
        end: formatDateForApi(end),
    };
};

export const formatWeekRangeForDisplay = (date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const options = { day: '2-digit', month: 'long' };
    const startStr = start.toLocaleDateString(RU_LOCALE_STRING, options);
    const endStr = end.toLocaleDateString(RU_LOCALE_STRING, options);

    return `${startStr} - ${endStr}`;
};