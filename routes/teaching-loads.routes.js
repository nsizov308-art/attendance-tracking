import { Router } from 'express';
import * as controller from '../controllers/teaching-loads.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { teachingLoadInput, teachingLoadsQuery } from '../schemas/teaching-loads.js';

export const teachingLoadsRouter = Router();
const validateInput = validateBody(teachingLoadInput);

teachingLoadsRouter.get('/', validateQuery(teachingLoadsQuery), controller.list);
teachingLoadsRouter.get('/:id', validateId, controller.getById);
teachingLoadsRouter.post('/', validateInput, controller.create);
teachingLoadsRouter.put('/:id', validateId, validateInput, controller.update);
teachingLoadsRouter.delete('/:id', validateId, controller.remove);
