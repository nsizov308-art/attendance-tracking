import { Router } from 'express';
import * as controller from '../controllers/attendance.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { attendanceInput, attendanceQuery } from '../schemas/attendance.js';

export const attendanceRouter = Router();
const validateInput = validateBody(attendanceInput);

attendanceRouter.get('/', validateQuery(attendanceQuery), controller.list);
attendanceRouter.get('/:id', validateId, controller.getById);
attendanceRouter.post('/', validateInput, controller.create);
attendanceRouter.put('/:id', validateId, validateInput, controller.update);
attendanceRouter.delete('/:id', validateId, controller.remove);
