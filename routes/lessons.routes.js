import { Router } from 'express';
import * as controller from '../controllers/lessons.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { lessonInput, lessonsQuery } from '../schemas/lessons.js';

export const lessonsRouter = Router();
const validateInput = validateBody(lessonInput);

lessonsRouter.get('/', validateQuery(lessonsQuery), controller.list);
lessonsRouter.get('/:id', validateId, controller.getById);
lessonsRouter.post('/', validateInput, controller.create);
lessonsRouter.put('/:id', validateId, validateInput, controller.update);
lessonsRouter.delete('/:id', validateId, controller.remove);
