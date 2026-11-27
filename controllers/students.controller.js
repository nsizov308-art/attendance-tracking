import { pool } from '../db.js';

const columns = 'id, last_name, first_name, record_book_no, group_id';

export async function list(req, res) {
  const { id, last_name, first_name, record_book_no, group_id, search, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM students
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::text IS NULL OR strpos(lower(last_name), lower($2)) > 0)
       AND ($3::text IS NULL OR strpos(lower(first_name), lower($3)) > 0)
       AND ($4::text IS NULL OR strpos(lower(record_book_no), lower($4)) > 0)
       AND ($5::integer IS NULL OR group_id = $5)
       AND ($6::text IS NULL OR strpos(lower(concat_ws(' ', last_name, first_name, record_book_no)), lower($6)) > 0)
     ORDER BY id LIMIT $7 OFFSET $8`,
    [id, last_name, first_name, record_book_no, group_id, search, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [student] } = await pool.query(
    `SELECT ${columns} FROM students WHERE id = $1`, [res.locals.id],
  );
  if (!student) return res.status(404).json({ error: 'Студент не найден' });
  res.json(student);
}

export async function create(req, res) {
  const { last_name, first_name, record_book_no, group_id } = req.body;
  const { rows: [student] } = await pool.query(
    `INSERT INTO students (last_name, first_name, record_book_no, group_id)
     VALUES ($1, $2, $3, $4) RETURNING ${columns}`,
    [last_name, first_name, record_book_no, group_id],
  );
  res.location(`${req.baseUrl}/${student.id}`).status(201).json(student);
}

export async function update(req, res) {
  const { last_name, first_name, record_book_no, group_id } = req.body;
  const { rows: [student] } = await pool.query(
    `UPDATE students
     SET last_name = $1, first_name = $2, record_book_no = $3, group_id = $4
     WHERE id = $5 RETURNING ${columns}`,
    [last_name, first_name, record_book_no, group_id, res.locals.id],
  );
  if (!student) return res.status(404).json({ error: 'Студент не найден' });
  res.json(student);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM students WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Студент не найден' });
  res.status(204).end();
}
