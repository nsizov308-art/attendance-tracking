import { Router } from 'express';
import * as controller from '../controllers/attendance-statuses.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { attendanceStatusInput, attendanceStatusesQuery } from '../schemas/attendance-statuses.js';

export const attendanceStatusesRouter = Router();
const validateInput = validateBody(attendanceStatusInput);

attendanceStatusesRouter.get('/', validateQuery(attendanceStatusesQuery), controller.list);
attendanceStatusesRouter.get('/:id', validateId, controller.getById);
attendanceStatusesRouter.post('/', validateInput, controller.create);
attendanceStatusesRouter.put('/:id', validateId, validateInput, controller.update);
attendanceStatusesRouter.delete('/:id', validateId, controller.remove);
