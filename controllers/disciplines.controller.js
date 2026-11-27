import { pool } from '../db.js';

const columns = 'id, name';

export async function list(req, res) {
  const { id, name, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM disciplines
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::text IS NULL OR strpos(lower(name), lower($2)) > 0)
     ORDER BY id LIMIT $3 OFFSET $4`,
    [id, name, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [discipline] } = await pool.query(
    `SELECT ${columns} FROM disciplines WHERE id = $1`, [res.locals.id],
  );
  if (!discipline) return res.status(404).json({ error: 'Дисциплина не найдена' });
  res.json(discipline);
}

export async function create(req, res) {
  const { name } = req.body;
  const { rows: [discipline] } = await pool.query(
    `INSERT INTO disciplines (name)
     VALUES ($1) RETURNING ${columns}`,
    [name],
  );
  res.location(`${req.baseUrl}/${discipline.id}`).status(201).json(discipline);
}

export async function update(req, res) {
  const { name } = req.body;
  const { rows: [discipline] } = await pool.query(
    `UPDATE disciplines
     SET name = $1
     WHERE id = $2 RETURNING ${columns}`,
    [name, res.locals.id],
  );
  if (!discipline) return res.status(404).json({ error: 'Дисциплина не найдена' });
  res.json(discipline);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM disciplines WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Дисциплина не найдена' });
  res.status(204).end();
}
