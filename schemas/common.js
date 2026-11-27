export function integer(maximum = 2147483647, example = 1) {
  return { type: 'integer', minimum: 1, maximum, example };
}

export const id = integer();
export const date = {
  type: 'string', format: 'date', pattern: '^(?!0000)\\d{4}-\\d{2}-\\d{2}$', example: '2026-09-07',
};

export function string(maxLength, example) {
  return { type: 'string', minLength: 1, maxLength, pattern: '^[^\\u0000]+$', example };
}

export function object(properties) {
  return { type: 'object', properties, required: Object.keys(properties) };
}

export function listQuery(filters) {
  return {
    id: { schema: id },
    ...filters,
    limit: { schema: { ...integer(200, 50), default: 50 } },
    offset: { schema: { ...integer(undefined, 0), minimum: 0, default: 0 } },
  };
}

export function textFilter(schema) {
  return { schema, description: 'Поиск по части текста без учёта регистра' };
}

export const dateRange = {
  date_from: { schema: date, description: 'С даты включительно' },
  date_to: { schema: date, description: 'По дату включительно' },
};
