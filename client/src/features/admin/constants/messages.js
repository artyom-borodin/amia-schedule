export const SCHEDULE_SYNC_MESSAGES = {
    STARTED: 'Синхронизация началась. Это может занять несколько минут...',
    ERROR_PREFIX: 'Ошибка: ',
    UNKNOWN_ERROR: 'Произошла неизвестная ошибка',
};

export const SCHEDULE_JSON_UPLOAD_MESSAGES = {
    STARTED: 'Загрузка и сохранение расписания...',
    ERROR_PREFIX: 'Ошибка: ',
    UNKNOWN_ERROR: 'Произошла неизвестная ошибка',
    INVALID_JSON: 'Выбранный файл не является валидным JSON',
    NOT_ARRAY: 'JSON должен содержать массив занятий',
    EMPTY: 'JSON-файл не содержит занятий',
};

export const CONFIRMATION_MESSAGES = {
    CREATE_ADMIN: 'Создать нового администратора?',
    DELETE_ADMIN: 'Вы уверены, что хотите удалить этого администратора?',
    DELETE_ENTITY: 'Вы уверены? Это действие удалит все связанные дочерние элементы',
};

export const ALERT_MESSAGES = {
    LOGIN_FAILED_DEFAULT: 'Не удалось войти. Попробуйте снова',
    ADMIN_LIST_LOAD_FAILED: 'Не удалось загрузить список админов',
    ADMIN_CREATED_SUCCESS: 'Админ создан! Ключ доступа:',
    ADMIN_CREATE_FAILED: 'Ошибка создания админа',
    ADMIN_DELETE_FAILED: 'Ошибка удаления админа',
    PERMISSIONS_LOAD_FAILED: 'Не удалось загрузить права доступа',
    DATA_SAVE_SUCCESS: 'Данные успешно сохранены!',
    DATA_SAVE_FAILED: 'Ошибка сохранения данных',
    STRUCTURE_DATA_LOAD_FAILED: 'Не удалось загрузить данные структуры университета',
    ADD_ENTITY_FAILED_PREFIX: 'Ошибка добавления:',
    DELETE_ENTITY_FAILED_PREFIX: 'Ошибка удаления:',
};