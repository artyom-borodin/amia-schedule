import React from 'react';
import styles from './EntitySection.module.css';
import { CloseIcon } from '../../../../components/icons';
import { ENTITY_SECTION_TEXTS } from '../../constants/componentTexts';

const EntitySection = ({ title, items, onAdd, onDelete, children, emptyListText }) => (
    <div className={styles.section}>
        <h4>{title}</h4>
        <div className={styles.listContainer}>
            {items.length > 0 ? (
                <ul className={styles.list}>
                    {items.map(item => (
                        <li key={item.id}>
                            <span>{item.name} {item.facultyName && `(${item.facultyName})`} {item.departmentName && `(${item.departmentName})`}</span>
                            <button onClick={() => onDelete(item.id)} className={styles.deleteBtn}>
                                <CloseIcon />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.emptyList}>{emptyListText || ENTITY_SECTION_TEXTS.EMPTY_LIST}</p>
            )}
        </div>
        <form onSubmit={onAdd} className={styles.addForm}>
            {children}
            <button type="submit" className="primary">{ENTITY_SECTION_TEXTS.ADD_BUTTON}</button>
        </form>
    </div>
);

export default EntitySection;