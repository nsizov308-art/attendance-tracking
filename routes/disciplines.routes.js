import { Router } from 'express';
import * as controller from '../controllers/disciplines.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { disciplineInput, disciplinesQuery } from '../schemas/disciplines.js';

export const disciplinesRouter = Router();
const validateInput = validateBody(disciplineInput);

disciplinesRouter.get('/', validateQuery(disciplinesQuery), controller.list);
disciplinesRouter.get('/:id', validateId, controller.getById);
disciplinesRouter.post('/', validateInput, controller.create);
disciplinesRouter.put('/:id', validateId, validateInput, controller.update);
disciplinesRouter.delete('/:id', validateId, controller.remove);
