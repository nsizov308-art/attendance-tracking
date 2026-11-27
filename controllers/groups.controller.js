import { pool } from '../db.js';

const columns = 'id, name, faculty, direction, course';

export async function list(req, res) {
  const { id, name, faculty, direction, course, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM groups
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::text IS NULL OR strpos(lower(name), lower($2)) > 0)
       AND ($3::text IS NULL OR strpos(lower(faculty), lower($3)) > 0)
       AND ($4::text IS NULL OR strpos(lower(direction), lower($4)) > 0)
       AND ($5::integer IS NULL OR course = $5)
     ORDER BY id LIMIT $6 OFFSET $7`,
    [id, name, faculty, direction, course, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [group] } = await pool.query(
    `SELECT ${columns} FROM groups WHERE id = $1`, [res.locals.id],
  );
  if (!group) return res.status(404).json({ error: 'Группа не найдена' });
  res.json(group);
}

export async function create(req, res) {
  const { name, faculty, direction, course } = req.body;
  const { rows: [group] } = await pool.query(
    `INSERT INTO groups (name, faculty, direction, course)
     VALUES ($1, $2, $3, $4) RETURNING ${columns}`,
    [name, faculty, direction, course],
  );
  res.location(`${req.baseUrl}/${group.id}`).status(201).json(group);
}

export async function update(req, res) {
  const { name, faculty, direction, course } = req.body;
  const { rows: [group] } = await pool.query(
    `UPDATE groups
     SET name = $1, faculty = $2, direction = $3, course = $4
     WHERE id = $5 RETURNING ${columns}`,
    [name, faculty, direction, course, res.locals.id],
  );
  if (!group) return res.status(404).json({ error: 'Группа не найдена' });
  res.json(group);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM groups WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Группа не найдена' });
  res.status(204).end();
}
