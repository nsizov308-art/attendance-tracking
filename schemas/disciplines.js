import { id, listQuery, object, string, textFilter } from './common.js';

export const disciplineInput = object({
  name: string(100, 'Базы данных'),
});

export const discipline = object({ id, ...disciplineInput.properties });

export const disciplinesQuery = listQuery({
  name: textFilter(disciplineInput.properties.name),
});
