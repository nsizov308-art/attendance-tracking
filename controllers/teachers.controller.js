import { pool } from '../db.js';

const columns = 'id, last_name, first_name, job_title';

export async function list(req, res) {
  const { id, last_name, first_name, job_title, search, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM teachers
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::text IS NULL OR strpos(lower(last_name), lower($2)) > 0)
       AND ($3::text IS NULL OR strpos(lower(first_name), lower($3)) > 0)
       AND ($4::text IS NULL OR strpos(lower(job_title), lower($4)) > 0)
       AND ($5::text IS NULL OR strpos(lower(concat_ws(' ', last_name, first_name)), lower($5)) > 0)
     ORDER BY id LIMIT $6 OFFSET $7`,
    [id, last_name, first_name, job_title, search, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [teacher] } = await pool.query(
    `SELECT ${columns} FROM teachers WHERE id = $1`, [res.locals.id],
  );
  if (!teacher) return res.status(404).json({ error: 'Преподаватель не найден' });
  res.json(teacher);
}

export async function create(req, res) {
  const { last_name, first_name, job_title } = req.body;
  const { rows: [teacher] } = await pool.query(
    `INSERT INTO teachers (last_name, first_name, job_title)
     VALUES ($1, $2, $3) RETURNING ${columns}`,
    [last_name, first_name, job_title],
  );
  res.location(`${req.baseUrl}/${teacher.id}`).status(201).json(teacher);
}

export async function update(req, res) {
  const { last_name, first_name, job_title } = req.body;
  const { rows: [teacher] } = await pool.query(
    `UPDATE teachers
     SET last_name = $1, first_name = $2, job_title = $3
     WHERE id = $4 RETURNING ${columns}`,
    [last_name, first_name, job_title, res.locals.id],
  );
  if (!teacher) return res.status(404).json({ error: 'Преподаватель не найден' });
  res.json(teacher);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM teachers WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Преподаватель не найден' });
  res.status(204).end();
}
