export const LOCAL_STORAGE_MESSAGES = {
    READ_ERROR: (key, error) => `Error reading localStorage key “${key}”: ${error}`,
    SET_ERROR: (key, error) => `Error setting localStorage key “${key}”: ${error}`,
};

export const API_MESSAGES = {
    INVALID_DATE: "Invalid date provided",
    ADMIN_KEY_PARSE_FAILED: "Failed to parse admin key from localStorage",
};

export const FETCH_MESSAGES = {
    SCHEDULE_META_FAILED: "Failed to fetch schedule meta",
    STRUCTURE_DATA_FAILED: "Failed to fetch structure data:",
};