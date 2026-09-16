import { useLayoutEffect, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { THEME_KEY } from '../constants/storageKeys';
import { THEMES } from '../constants/themeConstants';

const getPreferredTheme = () => (
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT
);

export const useTheme = () => {
    const defaultTheme = useMemo(getPreferredTheme, []);
    const [theme, setTheme] = useLocalStorage(THEME_KEY, defaultTheme);

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const toggleTheme = () => setTheme((prev) => (prev === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK));

    return { theme, toggleTheme };
};
