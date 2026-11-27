import { id, listQuery, object, string, textFilter } from './common.js';

export const attendanceStatusInput = object({
  name: string(30, 'Присутствовал'),
});

export const attendanceStatus = object({ id, ...attendanceStatusInput.properties });

export const attendanceStatusesQuery = listQuery({
  name: textFilter(attendanceStatusInput.properties.name),
});
