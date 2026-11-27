-- Выполнять в уже созданной базе attendance.
-- Создаёт таблицы и добавляет демонстрационные записи.
BEGIN;

SELECT pg_advisory_xact_lock(248103, 1);

CREATE TABLE IF NOT EXISTS groups (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(20) NOT NULL UNIQUE,
    faculty varchar(100) NOT NULL,
    direction varchar(100) NOT NULL,
    course smallint NOT NULL CHECK (course BETWEEN 1 AND 6)
);

CREATE TABLE IF NOT EXISTS students (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    last_name varchar(50) NOT NULL,
    first_name varchar(50) NOT NULL,
    record_book_no varchar(20) NOT NULL UNIQUE,
    group_id integer NOT NULL REFERENCES groups (id)
);

CREATE TABLE IF NOT EXISTS disciplines (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS teachers (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    last_name varchar(50) NOT NULL,
    first_name varchar(50) NOT NULL,
    job_title varchar(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS teaching_loads (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id integer NOT NULL REFERENCES groups (id),
    discipline_id integer NOT NULL REFERENCES disciplines (id),
    teacher_id integer NOT NULL REFERENCES teachers (id),
    planned_lessons smallint NOT NULL CHECK (planned_lessons > 0),
    UNIQUE (group_id, discipline_id, teacher_id)
);

CREATE TABLE IF NOT EXISTS lessons (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    teaching_load_id integer NOT NULL REFERENCES teaching_loads (id),
    lesson_date date NOT NULL,
    UNIQUE (teaching_load_id, lesson_date)
);

CREATE TABLE IF NOT EXISTS attendance_statuses (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(30) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS attendance (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_id integer NOT NULL REFERENCES lessons (id),
    student_id integer NOT NULL REFERENCES students (id),
    status_id integer NOT NULL REFERENCES attendance_statuses (id),
    UNIQUE (lesson_id, student_id)
);

INSERT INTO groups (name, faculty, direction, course) VALUES
    ('ИС-21', 'Информационные технологии', 'Информационные системы', 2),
    ('ПИ-31', 'Информационные технологии', 'Прикладная информатика', 3)
ON CONFLICT (name) DO NOTHING;

INSERT INTO disciplines (name) VALUES ('Базы данных'), ('Программирование')
ON CONFLICT (name) DO NOTHING;

INSERT INTO attendance_statuses (name) VALUES
    ('Присутствовал'), ('Отсутствовал'), ('Опоздал'), ('Уважительная причина')
ON CONFLICT (name) DO NOTHING;

INSERT INTO teachers (last_name, first_name, job_title)
SELECT seed.last_name, seed.first_name, seed.job_title
FROM (VALUES
    ('Кузнецова', 'Анна', 'Доцент'),
    ('Смирнов', 'Алексей', 'Старший преподаватель')
) AS seed (last_name, first_name, job_title)
WHERE NOT EXISTS (
    SELECT 1 FROM teachers t
    WHERE (t.last_name, t.first_name, t.job_title) = (seed.last_name, seed.first_name, seed.job_title)
);

INSERT INTO students (last_name, first_name, record_book_no, group_id)
SELECT seed.last_name, seed.first_name, seed.record_book_no, g.id
FROM (VALUES
    ('Иванова', 'Мария', 'ИС-2101', 'ИС-21'),
    ('Петров', 'Иван', 'ИС-2102', 'ИС-21'),
    ('Соколова', 'Елена', 'ПИ-3101', 'ПИ-31'),
    ('Волков', 'Дмитрий', 'ПИ-3102', 'ПИ-31')
) AS seed (last_name, first_name, record_book_no, group_name)
JOIN groups g ON g.name = seed.group_name
ON CONFLICT (record_book_no) DO NOTHING;

INSERT INTO teaching_loads (group_id, discipline_id, teacher_id, planned_lessons)
SELECT g.id, d.id, t.id, seed.planned_lessons
FROM (VALUES
    ('ИС-21', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', 16),
    ('ПИ-31', 'Программирование', 'Смирнов', 'Алексей', 'Старший преподаватель', 20)
) AS seed (group_name, discipline_name, last_name, first_name, job_title, planned_lessons)
JOIN groups g ON g.name = seed.group_name
JOIN disciplines d ON d.name = seed.discipline_name
JOIN LATERAL (
    SELECT id FROM teachers
    WHERE (last_name, first_name, job_title) = (seed.last_name, seed.first_name, seed.job_title)
    ORDER BY id LIMIT 1
) t ON true
ON CONFLICT (group_id, discipline_id, teacher_id) DO NOTHING;

INSERT INTO lessons (teaching_load_id, lesson_date)
SELECT tl.id, seed.lesson_date
FROM (VALUES
    ('ИС-21', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-07'),
    ('ИС-21', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-14'),
    ('ПИ-31', 'Программирование', 'Смирнов', 'Алексей', 'Старший преподаватель', DATE '2026-09-08')
) AS seed (group_name, discipline_name, last_name, first_name, job_title, lesson_date)
JOIN groups g ON g.name = seed.group_name
JOIN disciplines d ON d.name = seed.discipline_name
JOIN LATERAL (
    SELECT id FROM teachers
    WHERE (last_name, first_name, job_title) = (seed.last_name, seed.first_name, seed.job_title)
    ORDER BY id LIMIT 1
) t ON true
JOIN teaching_loads tl ON (tl.group_id, tl.discipline_id, tl.teacher_id) = (g.id, d.id, t.id)
ON CONFLICT (teaching_load_id, lesson_date) DO NOTHING;

INSERT INTO attendance (lesson_id, student_id, status_id)
SELECT l.id, s.id, ast.id
FROM (VALUES
    ('ИС-2101', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-07', 'Присутствовал'),
    ('ИС-2102', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-07', 'Опоздал'),
    ('ИС-2101', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-14', 'Отсутствовал'),
    ('ИС-2102', 'Базы данных', 'Кузнецова', 'Анна', 'Доцент', DATE '2026-09-14', 'Присутствовал'),
    ('ПИ-3101', 'Программирование', 'Смирнов', 'Алексей', 'Старший преподаватель', DATE '2026-09-08', 'Присутствовал'),
    ('ПИ-3102', 'Программирование', 'Смирнов', 'Алексей', 'Старший преподаватель', DATE '2026-09-08', 'Уважительная причина')
) AS seed (record_book_no, discipline_name, last_name, first_name, job_title, lesson_date, status_name)
JOIN students s ON s.record_book_no = seed.record_book_no
JOIN disciplines d ON d.name = seed.discipline_name
JOIN LATERAL (
    SELECT id FROM teachers
    WHERE (last_name, first_name, job_title) = (seed.last_name, seed.first_name, seed.job_title)
    ORDER BY id LIMIT 1
) t ON true
JOIN teaching_loads tl ON (tl.group_id, tl.discipline_id, tl.teacher_id) = (s.group_id, d.id, t.id)
JOIN lessons l ON l.teaching_load_id = tl.id AND l.lesson_date = seed.lesson_date
JOIN attendance_statuses ast ON ast.name = seed.status_name
ON CONFLICT (lesson_id, student_id) DO NOTHING;

COMMIT;
