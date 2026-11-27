import { id } from './schemas/common.js';
import { group, groupInput, groupsQuery } from './schemas/groups.js';
import { student, studentInput, studentsQuery } from './schemas/students.js';
import { discipline, disciplineInput, disciplinesQuery } from './schemas/disciplines.js';
import { teacher, teacherInput, teachersQuery } from './schemas/teachers.js';
import { teachingLoad, teachingLoadInput, teachingLoadsQuery } from './schemas/teaching-loads.js';
import { lesson, lessonInput, lessonsQuery } from './schemas/lessons.js';
import { attendanceStatus, attendanceStatusInput, attendanceStatusesQuery } from './schemas/attendance-statuses.js';
import { attendance, attendanceInput, attendanceQuery } from './schemas/attendance.js';

const resources = [
  {
    path: '/api/groups', tag: 'Группы', model: 'Group',
    input: groupInput, output: group, query: groupsQuery,
  },
  {
    path: '/api/students', tag: 'Студенты', model: 'Student',
    input: studentInput, output: student, query: studentsQuery,
  },
  {
    path: '/api/disciplines', tag: 'Дисциплины', model: 'Discipline',
    input: disciplineInput, output: discipline, query: disciplinesQuery,
  },
  {
    path: '/api/teachers', tag: 'Преподаватели', model: 'Teacher',
    input: teacherInput, output: teacher, query: teachersQuery,
  },
  {
    path: '/api/teaching-loads', tag: 'Учебная нагрузка', model: 'TeachingLoad',
    input: teachingLoadInput, output: teachingLoad, query: teachingLoadsQuery,
  },
  {
    path: '/api/lessons', tag: 'Занятия', model: 'Lesson',
    input: lessonInput, output: lesson, query: lessonsQuery,
  },
  {
    path: '/api/attendance-statuses', tag: 'Статусы посещения', model: 'AttendanceStatus',
    input: attendanceStatusInput, output: attendanceStatus, query: attendanceStatusesQuery,
  },
  {
    path: '/api/attendance', tag: 'Посещения', model: 'Attendance',
    input: attendanceInput, output: attendance, query: attendanceQuery,
  },
];

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ 'application/json': { schema } });
const result = (description, schema) => ({ description, content: json(schema) });
const pathId = { in: 'path', name: 'id', required: true, schema: id };
const invalid = result('Некорректные параметры или тело запроса', ref('Error'));
const missing = result('Запись не найдена', ref('Error'));
const conflict = result('Конфликт уникальности или нарушение связи', ref('Error'));
const internal = result('Внутренняя ошибка сервера', ref('Error'));

function operation(tag, summary, responses, extra = {}) {
  return { tags: [tag], summary, ...extra, responses: { ...responses, 500: internal } };
}

export function swaggerDocument() {
  const paths = {};
  const schemas = {
    Error: {
      type: 'object',
      required: ['error'],
      properties: {
        error: { type: 'string' },
        details: {
          type: 'array',
          items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } },
        },
      },
    },
  };

  for (const { path, tag, model, input, output, query } of resources) {
    schemas[model] = output;
    schemas[`${model}Input`] = input;
    const item = ref(model);
    const requestBody = { required: true, content: json(ref(`${model}Input`)) };
    const parameters = Object.entries(query).map(([name, { schema, description }]) => ({
      in: 'query', name, schema, description,
    }));

    paths[path] = {
      get: operation(tag, 'Получить список', {
        200: result('Список записей', { type: 'array', items: item }), 400: invalid,
      }, { parameters }),
      post: operation(tag, 'Создать запись', {
        201: {
          ...result('Запись создана', item),
          headers: { Location: { description: 'Путь к новой записи', schema: { type: 'string' } } },
        },
        400: invalid, 409: conflict,
      }, { requestBody }),
    };

    paths[`${path}/{id}`] = {
      parameters: [pathId],
      get: operation(tag, 'Получить запись', { 200: result('Запись', item), 400: invalid, 404: missing }),
      put: operation(tag, 'Изменить запись целиком', {
        200: result('Запись изменена', item), 400: invalid, 404: missing, 409: conflict,
      }, { requestBody }),
      delete: operation(tag, 'Удалить запись', {
        204: { description: 'Запись удалена' }, 400: invalid, 404: missing, 409: conflict,
      }),
    };
  }

  return {
    openapi: '3.0.3',
    info: { title: 'Учёт посещаемости студентов', version: '1.0.0' },
    servers: [{ url: '/' }],
    tags: resources.map(({ tag: name }) => ({ name })),
    paths,
    components: { schemas },
  };
}
