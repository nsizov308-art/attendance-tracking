import { pool } from '../db.js';

const columns = 'id, name';

export async function list(req, res) {
  const { id, name, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM attendance_statuses
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::text IS NULL OR strpos(lower(name), lower($2)) > 0)
     ORDER BY id LIMIT $3 OFFSET $4`,
    [id, name, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [attendanceStatus] } = await pool.query(
    `SELECT ${columns} FROM attendance_statuses WHERE id = $1`, [res.locals.id],
  );
  if (!attendanceStatus) return res.status(404).json({ error: 'Статус посещения не найден' });
  res.json(attendanceStatus);
}

export async function create(req, res) {
  const { name } = req.body;
  const { rows: [attendanceStatus] } = await pool.query(
    `INSERT INTO attendance_statuses (name)
     VALUES ($1) RETURNING ${columns}`,
    [name],
  );
  res.location(`${req.baseUrl}/${attendanceStatus.id}`).status(201).json(attendanceStatus);
}

export async function update(req, res) {
  const { name } = req.body;
  const { rows: [attendanceStatus] } = await pool.query(
    `UPDATE attendance_statuses
     SET name = $1
     WHERE id = $2 RETURNING ${columns}`,
    [name, res.locals.id],
  );
  if (!attendanceStatus) return res.status(404).json({ error: 'Статус посещения не найден' });
  res.json(attendanceStatus);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM attendance_statuses WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Статус посещения не найден' });
  res.status(204).end();
}
