import { id, listQuery, object, string, textFilter } from './common.js';

export const teacherInput = object({
  last_name: string(50, 'Кузнецова'),
  first_name: string(50, 'Анна'),
  job_title: string(50, 'Доцент'),
});

export const teacher = object({ id, ...teacherInput.properties });

export const teachersQuery = listQuery({
  last_name: textFilter(teacherInput.properties.last_name),
  first_name: textFilter(teacherInput.properties.first_name),
  job_title: textFilter(teacherInput.properties.job_title),
  search: { schema: string(100, 'Кузнецова'), description: 'Поиск по фамилии и имени' },
});
