import { id, integer, listQuery, object, string, textFilter } from './common.js';

export const groupInput = object({
  name: string(20, 'ИС-21'),
  faculty: string(100, 'Информационные технологии'),
  direction: string(100, 'Информационные системы'),
  course: integer(6, 2),
});

export const group = object({ id, ...groupInput.properties });

export const groupsQuery = listQuery({
  name: textFilter(groupInput.properties.name),
  faculty: textFilter(groupInput.properties.faculty),
  direction: textFilter(groupInput.properties.direction),
  course: { schema: groupInput.properties.course },
});
