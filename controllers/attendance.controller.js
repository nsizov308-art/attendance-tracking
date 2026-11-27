import { pool } from '../db.js';

const columns = 'id, lesson_id, student_id, status_id';

export async function list(req, res) {
  const { id, lesson_id, student_id, status_id, group_id, lesson_date, date_from, date_to, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT a.id, a.lesson_id, a.student_id, a.status_id FROM attendance a
     JOIN lessons l ON l.id = a.lesson_id
     JOIN teaching_loads tl ON tl.id = l.teaching_load_id
     WHERE ($1::integer IS NULL OR a.id = $1)
       AND ($2::integer IS NULL OR a.lesson_id = $2)
       AND ($3::integer IS NULL OR a.student_id = $3)
       AND ($4::integer IS NULL OR a.status_id = $4)
       AND ($5::integer IS NULL OR tl.group_id = $5)
       AND ($6::date IS NULL OR l.lesson_date = $6)
       AND ($7::date IS NULL OR l.lesson_date >= $7)
       AND ($8::date IS NULL OR l.lesson_date <= $8)
     ORDER BY a.id LIMIT $9 OFFSET $10`,
    [id, lesson_id, student_id, status_id, group_id, lesson_date, date_from, date_to, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [attendanceMark] } = await pool.query(
    `SELECT ${columns} FROM attendance WHERE id = $1`, [res.locals.id],
  );
  if (!attendanceMark) return res.status(404).json({ error: 'Отметка посещения не найдена' });
  res.json(attendanceMark);
}

export async function create(req, res) {
  const { lesson_id, student_id, status_id } = req.body;
  const { rows: [attendanceMark] } = await pool.query(
    `INSERT INTO attendance (lesson_id, student_id, status_id)
     VALUES ($1, $2, $3) RETURNING ${columns}`,
    [lesson_id, student_id, status_id],
  );
  res.location(`${req.baseUrl}/${attendanceMark.id}`).status(201).json(attendanceMark);
}

export async function update(req, res) {
  const { lesson_id, student_id, status_id } = req.body;
  const { rows: [attendanceMark] } = await pool.query(
    `UPDATE attendance
     SET lesson_id = $1, student_id = $2, status_id = $3
     WHERE id = $4 RETURNING ${columns}`,
    [lesson_id, student_id, status_id, res.locals.id],
  );
  if (!attendanceMark) return res.status(404).json({ error: 'Отметка посещения не найдена' });
  res.json(attendanceMark);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM attendance WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Отметка посещения не найдена' });
  res.status(204).end();
}
