# Учёт посещаемости студентов

REST API на Node.js, Express и PostgreSQL. Имена полей в JSON совпадают с колонками БД, даты передаются в формате `YYYY-MM-DD`.

## Запуск

1. Установите Node.js 22.18.0 или новее и запустите PostgreSQL.
2. Создайте в PostgreSQL пустую базу `attendance`, например командой `createdb -U postgres attendance` или через pgAdmin.
3. Скопируйте `.env.example` в `.env` и укажите параметры подключения к своей БД в переменных `DB_*`.
4. Выполните из папки проекта:

   ```sh
   npm ci
   npm run db:demo
   npm start
   ```

Откройте [Swagger UI](http://127.0.0.1:3000/api-docs/). Спецификация для фронтенда доступна по [адресу /api-docs.json](http://127.0.0.1:3000/api-docs.json). Разрешённые адреса фронтенда задаются в `CORS_ORIGINS` через запятую. По умолчанию это локальные адреса Vite на порту 5173.

- `npm run db:init` применяет [schema.sql](schema.sql) и создаёт таблицы.
- `npm run db:demo` применяет [init-demo.sql](init-demo.sql) и создаёт таблицы вместе с тестовыми данными. Повторный запуск сохраняет существующие записи и добавляет отсутствующие.

Оба SQL-файла можно выполнить через Query Tool в pgAdmin в уже созданной базе `attendance`.

## Маршруты и фильтры

| Путь списка | Фильтры |
| --- | --- |
| `/api/groups` | `name`, `faculty`, `direction`, `course` |
| `/api/students` | `last_name`, `first_name`, `record_book_no`, `group_id`, `search` |
| `/api/disciplines` | `name` |
| `/api/teachers` | `last_name`, `first_name`, `job_title`, `search` |
| `/api/teaching-loads` | `group_id`, `discipline_id`, `teacher_id`, `planned_lessons` |
| `/api/lessons` | `teaching_load_id`, `lesson_date`, `date_from`, `date_to` |
| `/api/attendance-statuses` | `name` |
| `/api/attendance` | `lesson_id`, `student_id`, `status_id`, `group_id`, `lesson_date`, `date_from`, `date_to` |

Любой список принимает `id`, `limit` (по умолчанию 50, максимум 200) и `offset` (по умолчанию 0). Указанные фильтры применяются одновременно. Текст ищется по части строки без учёта регистра, границы дат включаются.

- `GET /api/students?group_id=1&search=Иванова` ищет студента в группе.
- `GET /api/attendance?group_id=1&date_from=2026-09-07&date_to=2026-09-14` возвращает отметки за занятия группы в указанный период.
- `GET /api/students/1` возвращает конкретную запись по `id`. У каждой сущности есть такой маршрут.

Создание выполняется через `POST` на пути коллекции, полное обновление через `PUT` на пути записи, удаление через `DELETE` на пути записи. При создании API возвращает `201` с созданной записью и заголовком `Location`. При удалении API возвращает `204` с пустым телом. Ошибки приходят в теле вида `{"error":"Запись не найдена"}` с HTTP-статусом `400`, `404`, `409` или `500`.

## Файлы

- `server.js` подключает роутеры, Swagger и обработку HTTP-ответов.
- Для студентов маршруты находятся в `routes/students.routes.js`, SQL-запросы в `controllers/students.controller.js`, описание полей и фильтров в `schemas/students.js`. Остальные сущности устроены так же.
- `middleware/validate.js` проверяет ID, параметры списка и тело запроса. `swagger.js` использует те же схемы.
- `db.js` подключает PostgreSQL, `init-db.js` запускает выбранный SQL-файл.
