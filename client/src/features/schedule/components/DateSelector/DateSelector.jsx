import React, { forwardRef } from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import ru from 'date-fns/locale/ru';
import { ChevronLeftIcon, ChevronRightIcon } from '../../../../components/icons';
import { DEFAULT_LOCALE, DATE_PICKER_DATE_FORMAT, RU_LOCALE_STRING } from '../../../../app/constants/localeConstants';
import { DATE_SELECTOR_TEXTS } from '../../constants/componentTexts';
import styles from './DateSelector.module.css';

registerLocale(DEFAULT_LOCALE, ru);

const DateSelector = ({ currentDate, setCurrentDate }) => {
    const changeDate = (days) => {
        const newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + days);
        setCurrentDate(newDate);
    };

    const day = currentDate.getDate();
    const month = currentDate.toLocaleString(RU_LOCALE_STRING, { month: 'long' });
    const dayOfWeek = currentDate.toLocaleString(RU_LOCALE_STRING, { weekday: 'long' });

    const CustomDateInput = forwardRef(({ onClick }, ref) => (
        <div className={styles.dateInfo} onClick={onClick} ref={ref}>
            <div className={styles.dayNumber}>{day}</div>
            <div className={styles.monthDayWeek}>
                <div className={styles.month}>{month}</div>
                <div className={styles.dayOfWeek}>{dayOfWeek}</div>
            </div>
        </div>
    ));
    CustomDateInput.displayName = 'CustomDateInput';

    return (
        <div className={`${styles.dateSelector} card`}>
            <button className={styles.arrow} onClick={() => changeDate(-1)} aria-label={DATE_SELECTOR_TEXTS.PREVIOUS_DAY_ARIA}>
                <ChevronLeftIcon />
            </button>
            <DatePicker
                selected={currentDate}
                onChange={(date) => setCurrentDate(date)}
                customInput={<CustomDateInput />}
                locale={DEFAULT_LOCALE}
                dateFormat={DATE_PICKER_DATE_FORMAT}
            />
            <button className={styles.arrow} onClick={() => changeDate(1)} aria-label={DATE_SELECTOR_TEXTS.NEXT_DAY_ARIA}>
                <ChevronRightIcon />
            </button>
        </div>
    );
};

export default DateSelector;