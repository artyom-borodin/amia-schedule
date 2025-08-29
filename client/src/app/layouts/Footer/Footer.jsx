import React from 'react';
import { FOOTER_TEXTS } from '../../constants/uiTexts';
import styles from './Footer.module.css';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <p>
                {FOOTER_TEXTS.CONTACT_PROMPT}{' '}
                <a href={FOOTER_TEXTS.DEVELOPER_URL} target="_blank" rel="noopener noreferrer">
                    {FOOTER_TEXTS.DEVELOPER_HANDLE}
                </a>
            </p>
        </footer>
    );
};

export default Footer;