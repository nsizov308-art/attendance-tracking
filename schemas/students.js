import { id, listQuery, object, string, textFilter } from './common.js';

export const studentInput = object({
  last_name: string(50, 'Иванова'),
  first_name: string(50, 'Мария'),
  record_book_no: string(20, 'ИС-2101'),
  group_id: id,
});

export const student = object({ id, ...studentInput.properties });

export const studentsQuery = listQuery({
  last_name: textFilter(studentInput.properties.last_name),
  first_name: textFilter(studentInput.properties.first_name),
  record_book_no: textFilter(studentInput.properties.record_book_no),
  group_id: { schema: studentInput.properties.group_id },
  search: { schema: string(100, 'Иванова'), description: 'Поиск по фамилии, имени или номеру зачётной книжки' },
});
