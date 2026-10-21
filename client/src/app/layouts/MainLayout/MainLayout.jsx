import React from 'react';
import { APP_TITLE, LOGO_ALT_TEXT } from '../../constants/uiTexts';
import { useTheme } from '../../hooks/useTheme';
import ThemeToggle from '../../../components/ThemeToggle/ThemeToggle';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className={styles.appContainer}>
            <header className={styles.header}>
                <div className={styles.logo}>
                    <img src="/favicon/favicon.svg" alt={LOGO_ALT_TEXT} />
                    <h1>{APP_TITLE}</h1>
                </div>
                <nav className={styles.nav}>
                    <ThemeToggle theme={theme} onToggle={toggleTheme} />
                </nav>
            </header>
            <main className={styles.mainContent}>
                {children}
            </main>
            <footer className={styles.footer}>
                <p className={styles.footerTitle}>Разработчики</p>
                <div className={styles.contacts}>
                    <a href="mailto:romanpearsonspecter@proton.me">Война Роман <span>romanpearsonspecter@proton.me</span></a>
                    <a href="mailto:artyom-borodin@proton.me">Бородин Артем <span>artyom-borodin@proton.me</span></a>
                </div>
            </footer>
        </div>
    );
};

export default MainLayout;
