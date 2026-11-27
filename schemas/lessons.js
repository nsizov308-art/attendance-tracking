import { date, dateRange, id, listQuery, object } from './common.js';

export const lessonInput = object({
  teaching_load_id: id,
  lesson_date: date,
});

export const lesson = object({ id, ...lessonInput.properties });

export const lessonsQuery = listQuery({
  teaching_load_id: { schema: lessonInput.properties.teaching_load_id },
  lesson_date: { schema: lessonInput.properties.lesson_date },
  ...dateRange,
});
