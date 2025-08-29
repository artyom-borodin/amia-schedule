import { SUBJECT_STATUS } from '../constants/timeline';

const parseTimeRange = (timeString, date) => {
    try {
        const [startTimeStr, endTimeStr] = timeString.split('-');
        if (!startTimeStr || !endTimeStr) return null;

        const [startHours, startMinutes] = startTimeStr.split('.').map(Number);
        const [endHours, endMinutes] = endTimeStr.split('.').map(Number);

        if (isNaN(startHours) || isNaN(startMinutes) || isNaN(endHours) || isNaN(endMinutes)) {
            return null;
        }

        const startDate = new Date(date);
        startDate.setHours(startHours, startMinutes, 0, 0);

        const endDate = new Date(date);
        endDate.setHours(endHours, endMinutes, 0, 0);

        return { start: startDate, end: endDate };
    } catch (error) {
        console.error("Error parsing time range:", error);
        return null;
    }
};

export const getSubjectStatus = (timeString, scheduleDate) => {
    const timeRange = parseTimeRange(timeString, scheduleDate);
    if (!timeRange) {
        return SUBJECT_STATUS.FUTURE;
    }

    const now = new Date();
    const { start, end } = timeRange;

    if (now >= start && now <= end) {
        return SUBJECT_STATUS.PRESENT;
    }

    if (now > end) {
        return SUBJECT_STATUS.PAST;
    }

    return SUBJECT_STATUS.FUTURE;
};