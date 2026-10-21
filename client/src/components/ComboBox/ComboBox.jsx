import React from 'react';
import styles from './ComboBox.module.css';

const ComboBox = ({ id, value, items, onSelect, placeholder, disabled }) => {
    const current = value ?? '';

    const handleChange = (e) => {
        const next = e.target.value;
        onSelect(next === '' ? null : next);
    };

    return (
        <div className={styles.combo}>
            <select
                id={id}
                value={String(current)}
                onChange={handleChange}
                disabled={disabled}
            >
                <option value="">{placeholder ?? ''}</option>
                {(Array.isArray(items) ? items : []).map((item) => (
                    <option key={item.id} value={String(item.id)}>
                        {item.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default ComboBox;
