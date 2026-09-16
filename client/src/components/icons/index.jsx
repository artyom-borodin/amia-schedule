import React from 'react';
import { ICON_VIEWBOX_SIZE, STROKE_WIDTH } from './constants';

export const ChevronLeftIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.MEDIUM} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
);

export const ChevronRightIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.MEDIUM} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
);

export const CloseIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.THICK} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

export const ChevronDownIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.SEMI_THICK} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);

export const ChevronUpIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.SEMI_THICK} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
);

export const FireIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M5.926 20.574a7.26 7.26 0 0 0 3.039 1.511c.107.035.179-.105.107-.175-2.395-2.285-1.079-4.758-.107-5.873.693-.796 1.68-2.107 1.608-3.865 0-.176.18-.317.322-.211 1.359.703 2.288 2.25 2.538 3.515.394-.386.537-.984.537-1.511 0-.176.214-.317.393-.176 1.287 1.16 3.503 5.097-.072 8.19-.071.071 0 .212.072.177a8.761 8.761 0 0 0 3.003-1.442c5.827-4.5 2.037-12.48-.43-15.116-.321-.317-.893-.106-.893.351-.036.95-.322 2.004-1.072 2.707-.572-2.39-2.478-5.105-5.195-6.441-.357-.176-.786.105-.75.492.07 3.27-2.063 5.352-3.922 8.059-1.645 2.425-2.717 6.89.822 9.808z" />
    </svg>
);

export const ClockIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.MEDIUM} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
);

export const CheckIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.THICK} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);

export const SunIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.MEDIUM} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
);

export const MoonIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={ICON_VIEWBOX_SIZE} fill="none" stroke="currentColor" strokeWidth={STROKE_WIDTH.MEDIUM} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
);