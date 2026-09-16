import React from 'react';
import { THEMES } from '../../app/constants/themeConstants';
import { THEME_TOGGLE_TEXTS } from '../../app/constants/uiTexts';
import { SunIcon, MoonIcon } from '../icons';
import styles from './ThemeToggle.module.css';

const ThemeToggle = ({ theme, onToggle }) => {
    const isDark = theme === THEMES.DARK;

    return (
        <button
            type="button"
            className={styles.toggle}
            onClick={onToggle}
            aria-label={isDark ? THEME_TOGGLE_TEXTS.SWITCH_TO_LIGHT : THEME_TOGGLE_TEXTS.SWITCH_TO_DARK}
            title={isDark ? THEME_TOGGLE_TEXTS.SWITCH_TO_LIGHT : THEME_TOGGLE_TEXTS.SWITCH_TO_DARK}
        >
            {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
    );
};

export default ThemeToggle;
