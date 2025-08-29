import React from 'react';
import styles from './Placeholder.module.css';

const Placeholder = ({ text }) => (
    <div className={styles.placeholder}>
        <p>{text}</p>
    </div>
);

export default Placeholder;