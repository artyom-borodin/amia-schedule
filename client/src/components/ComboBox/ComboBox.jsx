import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import styles from './ComboBox.module.css';

const ComboBox = ({ id, value, items, onSelect, placeholder, disabled }) => {
    const [query, setQuery] = useState(null);
    const [open, setOpen] = useState(false);
    const [highlight, setHighlight] = useState(0);
    const [pos, setPos] = useState(null);
    const rootRef = useRef(null);

    const selected = items.find((item) => String(item.id) === String(value)) || null;
    const q = (query ?? '').trim().toLowerCase();
    const filtered = q ? items.filter((item) => item.name.toLowerCase().includes(q)) : items;

    const updatePos = () => {
        const input = rootRef.current?.querySelector('input');
        if (!input) return;
        const rect = input.getBoundingClientRect();
        setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    };

    useEffect(() => {
        if (!open) return;
        updatePos();
        const onDocClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                setOpen(false);
                setQuery(null);
            }
        };
        document.addEventListener('mousedown', onDocClick);
        window.addEventListener('resize', updatePos);
        document.addEventListener('scroll', updatePos, true);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            window.removeEventListener('resize', updatePos);
            document.removeEventListener('scroll', updatePos, true);
        };
    }, [open ]);

    useEffect(() => {
        setHighlight(0);
    }, [query, open, items]);

    useEffect(() => {
        if (disabled) {
            setOpen(false);
            setQuery(null);
        }
    }, [disabled]);

    const choose = (item) => {
        onSelect(item ? item.id : null);
        setQuery(null);
        setOpen(false);
    };

    const handleChange = (e) => {
        const next = e.target.value;
        setQuery(next);
        setOpen(true);
        const match = next.trim()
            ? items.find((item) => item.name.toLowerCase() === next.trim().toLowerCase())
            : null;
        onSelect(match ? match.id : null);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown' && filtered.length > 0) {
            e.preventDefault();
            setOpen(true);
            setHighlight((h) => (h + 1) % filtered.length);
        } else if (e.key === 'ArrowUp' && filtered.length > 0) {
            e.preventDefault();
            setHighlight((h) => (h - 1 + filtered.length) % filtered.length);
        } else if (e.key === 'Enter' && open && filtered[highlight]) {
            e.preventDefault();
            choose(filtered[highlight]);
        } else if (e.key === 'Escape') {
            setQuery(null);
            setOpen(false);
        }
    };

    return (
        <div className={styles.combo} ref={rootRef}>
            <input
                id={id}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls={`${id}-list`}
                autoComplete="off"
                value={query ?? selected?.name ?? ''}
                onChange={handleChange}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled}
            />
            {open && !disabled && filtered.length > 0 && pos && createPortal(
                <ul id={`${id}-list`} role="listbox" className={styles.list} style={{ top: pos.top, left: pos.left, width: pos.width }}>
                    {filtered.map((item, index) => (
                        <li
                            key={item.id}
                            role="option"
                            aria-selected={String(item.id) === String(value)}
                            className={[
                                styles.option,
                                index === highlight ? styles.highlight : '',
                                String(item.id) === String(value) ? styles.selected : '',
                            ].join(' ')}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                choose(item);
                            }}
                        >
                            {item.name}
                        </li>
                    ))}
                </ul>,
                document.body
            )}
        </div>
    );
};

export default ComboBox;
