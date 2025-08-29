export const ADMIN_DASHBOARD_TEXTS = {
    ACCESS_KEY_LABEL: 'Ключ доступа:',
    LOGOUT_BUTTON: 'Выйти',
    NO_PERMISSIONS_MESSAGE: 'У вас нет прав для доступа к разделам админ-панели',
};

export const DASHBOARD_TABS_TEXTS = {
    STRUCTURE: 'Управление структурой',
    SCHEDULES: 'Загрузка расписаний',
    ADMINS: 'Управление админами',
};

export const ADMIN_LOGIN_TEXTS = {
    TITLE: 'Авторизация',
    PLACEHOLDER: 'Ключ доступа',
    SUBMIT_BUTTON: 'Войти',
    SUBMIT_BUTTON_LOADING: 'Проверка...',
};

export const ENTITY_SECTION_TEXTS = {
    EMPTY_LIST: 'Список пуст',
    ADD_BUTTON: 'Добавить',
};

export const MANAGE_ADMINS_TEXTS = {
    MAIN_TITLE: 'Управление администраторами',
    CREATE_BUTTON: 'Создать админа',
    LIST_TITLE: 'Список админов',
    EDITOR_TITLE: 'Редактор прав',
    EDITING_LABEL: 'Редактирование прав для админа с ID:',
    SAVE_BUTTON: 'Сохранить права',
    PLACEHOLDER: 'Выберите администратора из списка для редактирования его прав',
};

export const MANAGE_STRUCTURE_TEXTS = {
    MAIN_TITLE: 'Управление структурой академии',
    FACULTIES_TITLE: 'Факультеты',
    DEPARTMENTS_TITLE: 'Кафедры',
    COURSES_TITLE: 'Курсы',
    FACULTY_INSTRUCTION: 'Добавляйте полное название, например: Следственно-экспертный факультет',
    DEPARTMENT_INSTRUCTION: 'Добавляйте полное название, например: Кафедра информационного права',
    COURSE_INSTRUCTION: 'Добавляйте полное название, например: 1 курс',
    FACULTY_PLACEHOLDER: 'Название факультета',
    DEPARTMENT_PLACEHOLDER: 'Название кафедры',
    COURSE_PLACEHOLDER: 'Название курса',
    SELECT_FACULTY_PLACEHOLDER: 'Выберите факультет',
    SELECT_DEPARTMENT_PLACEHOLDER: 'Выберите кафедру',
    SELECT_FACULTY_FOR_COURSES: 'Выберите факультет, чтобы увидеть список курсов',
};

export const SCHEDULE_MANAGER_TEXTS = {
    SYNC_IN_PROGRESS: 'Синхронизация...',
    SYNC_DEFAULT: 'Синхронизировать',
    UPLOAD_IN_PROGRESS: 'Обработка...',
    UPLOAD_DEFAULT: 'Загрузить и обработать',
    LAST_UPDATED_LABEL: 'Последнее обновление:',
    NEVER_UPDATED: 'никогда',
};

export const STUDENT_SCHEDULE_MANAGER_TEXTS = {
    TITLE: 'Расписание обучающихся',
    FACULTY_LABEL: 'Факультет:',
    COURSE_LABEL: 'Курс:',
    URL_LABEL: 'URL к Excel файлу:',
    URL_PLACEHOLDER: 'https://example.com/schedule.xlsx',
};

export const TEACHER_SCHEDULE_MANAGER_TEXTS = {
    TITLE: 'Расписание преподавателей',
    DEPARTMENT_LABEL: 'Кафедра:',
    FILE_LABEL: 'Excel файл:',
    FILE_INPUT_LABEL: 'Выберите файл',
    FILE_UPLOAD_HINT: 'Пожалуйста, прежде чем загрузить файл, пересохраните его в формат .xlsx, иначе возникнет ошибка',
};

export const UPLOAD_SCHEDULE_TEXTS = {
    MAIN_TITLE: 'Загрузка расписаний',
    STUDENT_TOGGLE: 'Для обучающихся',
    TEACHER_TOGGLE: 'Для преподавателей',
};