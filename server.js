import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { groupsRouter } from './routes/groups.routes.js';
import { studentsRouter } from './routes/students.routes.js';
import { disciplinesRouter } from './routes/disciplines.routes.js';
import { teachersRouter } from './routes/teachers.routes.js';
import { teachingLoadsRouter } from './routes/teaching-loads.routes.js';
import { lessonsRouter } from './routes/lessons.routes.js';
import { attendanceStatusesRouter } from './routes/attendance-statuses.routes.js';
import { attendanceRouter } from './routes/attendance.routes.js';
import { swaggerDocument } from './swagger.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST || '127.0.0.1';
const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean);

app.use(cors({ origin: origins.includes('*') ? '*' : origins, exposedHeaders: ['Location'] }));
app.use(express.json());

app.get('/', (req, res) => res.redirect('/api-docs/'));
app.get('/api-docs.json', (req, res) => res.json(swaggerDocument()));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(null, {
  swaggerOptions: { url: '/api-docs.json' },
}));

app.use('/api/groups', groupsRouter);
app.use('/api/students', studentsRouter);
app.use('/api/disciplines', disciplinesRouter);
app.use('/api/teachers', teachersRouter);
app.use('/api/teaching-loads', teachingLoadsRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/attendance-statuses', attendanceStatusesRouter);
app.use('/api/attendance', attendanceRouter);
app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === '23505') {
    return res.status(409).json({ error: 'Запись с такими уникальными значениями уже существует' });
  }
  if (error.code === '23503') {
    const message = req.method === 'DELETE' ? 'На запись ссылаются другие записи' : 'Связанная запись не найдена';
    return res.status(409).json({ error: message });
  }
  if (error.code === '23514') {
    return res.status(400).json({ error: 'Значение нарушает ограничение таблицы' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

const server = app.listen(port, host, () => {
  console.log(`Swagger: http://${host}:${server.address().port}/api-docs/`);
});
