import { date, dateRange, id, listQuery, object } from './common.js';

export const attendanceInput = object({
  lesson_id: id,
  student_id: id,
  status_id: id,
});

export const attendance = object({ id, ...attendanceInput.properties });

export const attendanceQuery = listQuery({
  lesson_id: { schema: attendanceInput.properties.lesson_id },
  student_id: { schema: attendanceInput.properties.student_id },
  status_id: { schema: attendanceInput.properties.status_id },
  group_id: { schema: id, description: 'Группа, для которой проводилось занятие' },
  lesson_date: { schema: date },
  ...dateRange,
});
