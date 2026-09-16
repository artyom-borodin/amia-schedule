import React, { forwardRef } from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import ru from 'date-fns/locale/ru';
import { ChevronLeftIcon, ChevronRightIcon } from '../../../../components/icons';
import { DEFAULT_LOCALE, DATE_PICKER_DATE_FORMAT, RU_LOCALE_STRING } from '../../../../app/constants/localeConstants';
import { DATE_SELECTOR_TEXTS } from '../../constants/componentTexts';
import { VIEW_MODES } from '../../constants/viewModes';
import { formatWeekRangeForDisplay } from '../../../../app/utils/dateUtils';
import styles from './DateSelector.module.css';

registerLocale(DEFAULT_LOCALE, ru);

const NavigationControls = ({ currentDate, setCurrentDate, viewMode }) => {
    const changeDate = (days) => {
        const newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + days);
        setCurrentDate(newDate);
    };

    const day = currentDate.getDate();
    const month = currentDate.toLocaleString(RU_LOCALE_STRING, { month: 'long' });
    const dayOfWeek = currentDate.toLocaleString(RU_LOCALE_STRING, { weekday: 'long' });
    const weekRange = formatWeekRangeForDisplay(currentDate);

    const CustomDateInput = forwardRef(({ onClick }, ref) => (
        <div className={styles.dateInfo} onClick={onClick} ref={ref}>
            {viewMode === VIEW_MODES.DAY ? (
                <>
                    <div className={styles.dayNumber}>{day}</div>
                    <div className={styles.monthDayWeek}>
                        <div className={styles.month}>{month}</div>
                        <div className={styles.dayOfWeek}>{dayOfWeek}</div>
                    </div>
                </>
            ) : (
                <div className={styles.weekRange}>
                    {weekRange}
                </div>
            )}
        </div>
    ));
    CustomDateInput.displayName = 'CustomDateInput';

    const step = viewMode === VIEW_MODES.DAY ? 1 : 7;
    const prevLabel = viewMode === VIEW_MODES.DAY ? DATE_SELECTOR_TEXTS.PREVIOUS_DAY_ARIA : DATE_SELECTOR_TEXTS.PREVIOUS_WEEK_ARIA;
    const nextLabel = viewMode === VIEW_MODES.DAY ? DATE_SELECTOR_TEXTS.NEXT_DAY_ARIA : DATE_SELECTOR_TEXTS.NEXT_WEEK_ARIA;

    return (
        <div className={`${styles.dateSelector} card`}>
            <div className={styles.dateRow}>
                <button className={styles.arrow} onClick={() => changeDate(-step)} aria-label={prevLabel}>
                    <ChevronLeftIcon />
                </button>
                <DatePicker
                    selected={currentDate}
                    onChange={(date) => setCurrentDate(date)}
                    customInput={<CustomDateInput />}
                    locale={DEFAULT_LOCALE}
                    dateFormat={DATE_PICKER_DATE_FORMAT}
                />
                <button className={styles.arrow} onClick={() => changeDate(step)} aria-label={nextLabel}>
                    <ChevronRightIcon />
                </button>
            </div>
            <button className={styles.today} onClick={() => setCurrentDate(new Date())}>
                {DATE_SELECTOR_TEXTS.TODAY_BUTTON}
            </button>
        </div>
    );
};

export default NavigationControls;