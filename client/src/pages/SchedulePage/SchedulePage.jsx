import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../../app/hooks/useLocalStorage';
import { SCHEDULE_SETTINGS_KEY } from '../../app/constants/storageKeys';
import { TARGET_TYPE } from '../../app/constants/apiConstants';
import { SCHEDULE_TYPES } from '../../features/schedule/constants/scheduleTypes';
import { SCHEDULE_MESSAGES } from '../../features/schedule/constants/messages';
import { publicApi } from '../../app/services/api';
import Settings from '../../features/schedule/components/Settings/Settings';
import DateSelector from '../../features/schedule/components/DateSelector/DateSelector';
import ScheduleView from '../../features/schedule/components/ScheduleView/ScheduleView';
import Placeholder from '../../features/schedule/components/Placeholder/Placeholder';
import ScheduleMetaInfo from '../../features/schedule/components/ScheduleMetaInfo/ScheduleMetaInfo';

const DEFAULT_SETTINGS = {
    type: SCHEDULE_TYPES.STUDENT,
    facultyId: null,
    courseId: null,
    groupId: null,
    departmentId: null,
    teacherId: null,
};

function SchedulePage() {
    const [settings, setSettings] = useLocalStorage(SCHEDULE_SETTINGS_KEY, DEFAULT_SETTINGS);
    const [currentDate, setCurrentDate] = useState(new Date());

    const [scheduleData, setScheduleData] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const getScheduleTarget = () => {
        if (settings.type === SCHEDULE_TYPES.STUDENT && settings.groupId) {
            return { targetType: TARGET_TYPE.GROUP, targetId: settings.groupId };
        }
        if (settings.type === SCHEDULE_TYPES.TEACHER && settings.teacherId) {
            return { targetType: TARGET_TYPE.TEACHER, targetId: settings.teacherId };
        }
        return null;
    };

    const scheduleTarget = getScheduleTarget();

    useEffect(() => {
        if (!scheduleTarget) {
            setScheduleData(null);
            setLastUpdated(null);
            setError('');
            return;
        }

        const fetchSchedule = async () => {
            setIsLoading(true);
            setError('');
            try {
                const res = await publicApi.getSchedule(scheduleTarget.targetType, scheduleTarget.targetId, currentDate);
                setScheduleData(res.data.data.schedule);
                setLastUpdated(res.data.data.lastUpdated);
            } catch (err) {
                console.error(err);
                setError(SCHEDULE_MESSAGES.ERROR);
                setScheduleData(null);
                setLastUpdated(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSchedule();
    }, [scheduleTarget?.targetId, scheduleTarget?.targetType, currentDate]);

    return (
        <>
            <Settings settings={settings} setSettings={setSettings} />
            <DateSelector currentDate={currentDate} setCurrentDate={setCurrentDate} />
            {scheduleTarget ? (
                <>
                    <ScheduleMetaInfo lastUpdated={lastUpdated} />
                    <ScheduleView
                        scheduleData={scheduleData}
                        isLoading={isLoading}
                        error={error}
                        currentDate={currentDate}
                    />
                </>
            ) : (
                <Placeholder text={SCHEDULE_MESSAGES.PLACEHOLDER} />
            )}
        </>
    );
}

export default SchedulePage;