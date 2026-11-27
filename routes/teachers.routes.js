import { Router } from 'express';
import * as controller from '../controllers/teachers.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { teacherInput, teachersQuery } from '../schemas/teachers.js';

export const teachersRouter = Router();
const validateInput = validateBody(teacherInput);

teachersRouter.get('/', validateQuery(teachersQuery), controller.list);
teachersRouter.get('/:id', validateId, controller.getById);
teachersRouter.post('/', validateInput, controller.create);
teachersRouter.put('/:id', validateId, validateInput, controller.update);
teachersRouter.delete('/:id', validateId, controller.remove);
