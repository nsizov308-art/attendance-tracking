import { id, integer, listQuery, object } from './common.js';

export const teachingLoadInput = object({
  group_id: id,
  discipline_id: id,
  teacher_id: id,
  planned_lessons: integer(32767, 16),
});

export const teachingLoad = object({ id, ...teachingLoadInput.properties });

export const teachingLoadsQuery = listQuery({
  group_id: { schema: teachingLoadInput.properties.group_id },
  discipline_id: { schema: teachingLoadInput.properties.discipline_id },
  teacher_id: { schema: teachingLoadInput.properties.teacher_id },
  planned_lessons: { schema: teachingLoadInput.properties.planned_lessons },
});
