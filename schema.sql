-- Выполнять в уже созданной базе attendance.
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

COMMIT;
