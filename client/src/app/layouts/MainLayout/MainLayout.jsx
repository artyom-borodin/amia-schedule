import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_LINKS, APP_TITLE, LOGO_ALT_TEXT } from '../../constants/uiTexts';
import Footer from '../Footer/Footer';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
    return (
        <div className={styles.appContainer}>
            <header className={styles.header}>
                <div className={styles.logo}>
                    <img src="/favicon/favicon.svg" alt={LOGO_ALT_TEXT} />
                    <h1>{APP_TITLE}</h1>
                </div>
                <nav className={styles.nav}>
                    <NavLink to="/" className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}>
                        {NAV_LINKS.SCHEDULE}
                    </NavLink>
                    <NavLink to="/admin" className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}>
                        {NAV_LINKS.ADMIN}
                    </NavLink>
                </nav>
            </header>
            <main className={styles.mainContent}>
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default MainLayout;