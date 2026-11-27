import { pool } from '../db.js';

const columns = 'id, teaching_load_id, lesson_date';

export async function list(req, res) {
  const { id, teaching_load_id, lesson_date, date_from, date_to, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM lessons
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::integer IS NULL OR teaching_load_id = $2)
       AND ($3::date IS NULL OR lesson_date = $3)
       AND ($4::date IS NULL OR lesson_date >= $4)
       AND ($5::date IS NULL OR lesson_date <= $5)
     ORDER BY id LIMIT $6 OFFSET $7`,
    [id, teaching_load_id, lesson_date, date_from, date_to, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [lesson] } = await pool.query(
    `SELECT ${columns} FROM lessons WHERE id = $1`, [res.locals.id],
  );
  if (!lesson) return res.status(404).json({ error: 'Занятие не найдено' });
  res.json(lesson);
}

export async function create(req, res) {
  const { teaching_load_id, lesson_date } = req.body;
  const { rows: [lesson] } = await pool.query(
    `INSERT INTO lessons (teaching_load_id, lesson_date)
     VALUES ($1, $2) RETURNING ${columns}`,
    [teaching_load_id, lesson_date],
  );
  res.location(`${req.baseUrl}/${lesson.id}`).status(201).json(lesson);
}

export async function update(req, res) {
  const { teaching_load_id, lesson_date } = req.body;
  const { rows: [lesson] } = await pool.query(
    `UPDATE lessons
     SET teaching_load_id = $1, lesson_date = $2
     WHERE id = $3 RETURNING ${columns}`,
    [teaching_load_id, lesson_date, res.locals.id],
  );
  if (!lesson) return res.status(404).json({ error: 'Занятие не найдено' });
  res.json(lesson);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM lessons WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Занятие не найдено' });
  res.status(204).end();
}
