import React, { useEffect, useMemo, useState } from 'react';
import styles from './LessonCountdown.module.css';

const toDateTime = (date, time) => {
    const [hours, minutes] = time.split('.').map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
};

const formatRemaining = (milliseconds) => {
    const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
};

function LessonCountdown({ schedule, date }) {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const lessonState = useMemo(() => {
        const lessons = (Array.isArray(schedule) ? schedule : []).flatMap(subject => {
            const [startText, endText] = (subject.time || '').split('-');
            const start = startText && toDateTime(date, startText);
            const end = endText && toDateTime(date, endText);
            return start && end ? [{ subject, start, end }] : [];
        }).sort((a, b) => a.start - b.start);

        const current = lessons.find(lesson => now >= lesson.start && now < lesson.end);
        if (current) return { mode: 'current', lesson: current, remaining: current.end - now };
        const next = lessons.find(lesson => lesson.start > now);
        if (next) return { mode: 'next', lesson: next, remaining: next.start - now };
        return { mode: 'done' };
    }, [schedule, date, now]);

    if (lessonState.mode === 'done') {
        return (
            <section className={`${styles.panel} ${styles.finished}`} aria-live="polite">
                <span className={styles.eyebrow}>На сегодня</span>
                <h2>Все пары закончились</h2>
                <p>Хорошего отдыха!</p>
            </section>
        );
    }

    const { mode, lesson, remaining } = lessonState;
    const title = lesson.subject.subject || lesson.subject.content_raw || lesson.subject.content || 'Пара';
    const [start, end] = lesson.subject.time.split('-');

    return (
        <section className={styles.panel} aria-live="polite">
            <div className={styles.copy}>
                <span className={styles.eyebrow}>{mode === 'current' ? 'Сейчас идёт пара' : 'Следующая пара'}</span>
                <h2>{title}</h2>
                <p>{mode === 'current' ? `Закончится в ${end}` : `Начало в ${start}`}</p>
            </div>
            <div className={styles.timerBlock}>
                <span className={styles.timerLabel}>{mode === 'current' ? 'До конца пары' : 'До начала пары'}</span>
                <strong className={styles.timer}>{formatRemaining(remaining)}</strong>
            </div>
        </section>
    );
}

export default LessonCountdown;
