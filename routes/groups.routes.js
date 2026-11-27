import { Router } from 'express';
import * as controller from '../controllers/groups.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { groupInput, groupsQuery } from '../schemas/groups.js';

export const groupsRouter = Router();
const validateInput = validateBody(groupInput);

groupsRouter.get('/', validateQuery(groupsQuery), controller.list);
groupsRouter.get('/:id', validateId, controller.getById);
groupsRouter.post('/', validateInput, controller.create);
groupsRouter.put('/:id', validateId, validateInput, controller.update);
groupsRouter.delete('/:id', validateId, controller.remove);
