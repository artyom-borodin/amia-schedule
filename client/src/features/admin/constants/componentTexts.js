export const ADMIN_DASHBOARD_TEXTS = {
    ACCESS_KEY_LABEL: 'Ключ доступа:',
    LOGOUT_BUTTON: 'Выйти',
    NO_PERMISSIONS_MESSAGE: 'У вас нет прав для доступа к разделам админ-панели',
};

export const DASHBOARD_TABS_TEXTS = {
    STRUCTURE: 'Управление структурой',
    SCHEDULES: 'Загрузка расписаний',
    SETTINGS: 'Настройки',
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
    EDITOR_TITLE: 'Редактор админа',
    EDITING_LABEL: 'Редактирование админа с ключом:',
    SAVE_BUTTON: 'Сохранить изменения',
    PLACEHOLDER: 'Выберите администратора из списка для редактирования',
    DESCRIPTION_LABEL: 'Описание:',
    DESCRIPTION_PLACEHOLDER: 'например, Админ кафедры философии',
    PERMISSIONS_TITLE: 'Права доступа:',
    NO_DESCRIPTION: 'Без описания',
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
    LAST_UPDATED_LABEL: 'Последнее обновление:',
    NEVER_UPDATED: 'никогда',
    AUTO_SYNC_LABEL: 'Включить автоматическую синхронизацию',
    AUTO_SYNC_HINT: 'Если включено, сервер будет проверять файл по URL на наличие изменений каждые 7 минут и обновлять расписание автоматически. После включения, чтобы применить изменения нажмите "Синхронизировать"',
};

export const STUDENT_SCHEDULE_MANAGER_TEXTS = {
    TITLE: 'Расписание обучающихся',
    FACULTY_LABEL: 'Факультет:',
    COURSE_LABEL: 'Курс:',
    FILE_LABEL: 'JSON-файл с расписанием:',
    FILE_HINT: 'Файл должен содержать массив занятий: группа, дата, время, предмет, тема, тип, преподаватель, аудитория.',
    REPLACE_FILE_BUTTON: 'Выбрать другой файл',
    STATS_GROUPS: 'Групп',
    STATS_LESSONS: 'Занятий',
    STATS_JOINT: 'Совмещённых',
    PREVIEW_TITLE: 'Первые занятия из файла:',
    UPLOAD_DEFAULT: 'Загрузить расписание',
    UPLOAD_IN_PROGRESS: 'Загрузка...',
};

export const TEACHER_SCHEDULE_MANAGER_TEXTS = {
    TITLE: 'Расписание преподавателей',
    DEPARTMENT_LABEL: 'Кафедра:',
    URL_LABEL: 'URL к Excel файлу:',
    URL_PLACEHOLDER: 'https://example.com/schedule.xlsx',
};

export const UPLOAD_SCHEDULE_TEXTS = {
    MAIN_TITLE: 'Загрузка расписаний',
    STUDENT_TOGGLE: 'Для обучающихся',
    TEACHER_TOGGLE: 'Для преподавателей',
};