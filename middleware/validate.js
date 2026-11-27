import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { id as idSchema } from '../schemas/common.js';

const ajv = new Ajv({ allErrors: true });
ajv.addKeyword('example');
addFormats(ajv);

export function validateBody(schema) {
  const validate = ajv.compile(schema);
  return (req, res, next) => {
    if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
      for (const [key, value] of Object.entries(req.body)) {
        if (typeof value === 'string') req.body[key] = value.trim();
      }
    }

    if (!validate(req.body)) {
      return res.status(400).json({
        error: 'Проверьте поля запроса',
        details: validate.errors.map(({ instancePath, message, params }) => ({
          field: instancePath.slice(1) || params.missingProperty || 'body',
          message,
        })),
      });
    }
    next();
  };
}

function parseInteger(value) {
  return typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : null;
}

const isId = ajv.compile(idSchema);

export function validateId(req, res, next) {
  const id = parseInteger(req.params.id);
  if (!isId(id)) {
    return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' });
  }
  res.locals.id = id;
  next();
}

export function validateQuery(filters) {
  const parameters = Object.entries(filters).map(([name, { schema }]) => {
    const { default: defaultValue = null, ...constraints } = schema;
    return { name, type: schema.type, defaultValue, validate: ajv.compile(constraints) };
  });

  return (req, res, next) => {
    const query = {};
    for (const { name, type, defaultValue, validate } of parameters) {
      const raw = req.query[name];
      if (raw === undefined) {
        query[name] = defaultValue;
        continue;
      }
      let value = raw;
      if (type === 'integer') value = parseInteger(raw);
      if (type === 'string' && typeof raw === 'string') value = raw.trim();
      if (!validate(value)) {
        return res.status(400).json({ error: `Некорректное значение параметра «${name}»` });
      }
      query[name] = value;
    }
    if (query.date_from && query.date_to && query.date_from > query.date_to) {
      return res.status(400).json({ error: 'date_from должен быть раньше или совпадать с date_to' });
    }
    res.locals.query = query;
    next();
  };
}
