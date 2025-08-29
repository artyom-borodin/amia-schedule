import React, { useRef, useId } from 'react';
import { CloseIcon } from '../icons';
import styles from './FileInput.module.css';

const FileInput = ({
    selectedFile,
    onChange,
    onClear,
    label,
    accept,
    disabled
}) => {
    const inputRef = useRef(null);
    const id = useId();

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            onChange(e.target.files[0]);
        }
    };

    const handleButtonClick = () => {
        inputRef.current?.click();
    };

    return (
        <div className={styles.container}>
            <input
                type="file"
                id={id}
                ref={inputRef}
                onChange={handleFileChange}
                className={styles.hiddenInput}
                accept={accept}
                disabled={disabled}
            />
            <button
                type="button"
                onClick={handleButtonClick}
                className="secondary"
                disabled={disabled}
            >
                {label}
            </button>
            {selectedFile && (
                <div className={styles.fileInfo}>
                    <span className={styles.fileName}>{selectedFile.name}</span>
                    <button
                        type="button"
                        onClick={onClear}
                        className={styles.clearButton}
                        aria-label="Remove file"
                        disabled={disabled}
                    >
                        <CloseIcon />
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileInput;