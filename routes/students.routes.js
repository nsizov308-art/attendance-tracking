import { Router } from 'express';
import * as controller from '../controllers/students.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { studentInput, studentsQuery } from '../schemas/students.js';

export const studentsRouter = Router();
const validateInput = validateBody(studentInput);

studentsRouter.get('/', validateQuery(studentsQuery), controller.list);
studentsRouter.get('/:id', validateId, controller.getById);
studentsRouter.post('/', validateInput, controller.create);
studentsRouter.put('/:id', validateId, validateInput, controller.update);
studentsRouter.delete('/:id', validateId, controller.remove);
