import { pool } from '../db.js';

const columns = 'id, group_id, discipline_id, teacher_id, planned_lessons';

export async function list(req, res) {
  const { id, group_id, discipline_id, teacher_id, planned_lessons, limit, offset } = res.locals.query;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM teaching_loads
     WHERE ($1::integer IS NULL OR id = $1)
       AND ($2::integer IS NULL OR group_id = $2)
       AND ($3::integer IS NULL OR discipline_id = $3)
       AND ($4::integer IS NULL OR teacher_id = $4)
       AND ($5::integer IS NULL OR planned_lessons = $5)
     ORDER BY id LIMIT $6 OFFSET $7`,
    [id, group_id, discipline_id, teacher_id, planned_lessons, limit, offset],
  );
  res.json(rows);
}

export async function getById(req, res) {
  const { rows: [teachingLoad] } = await pool.query(
    `SELECT ${columns} FROM teaching_loads WHERE id = $1`, [res.locals.id],
  );
  if (!teachingLoad) return res.status(404).json({ error: 'Учебная нагрузка не найдена' });
  res.json(teachingLoad);
}

export async function create(req, res) {
  const { group_id, discipline_id, teacher_id, planned_lessons } = req.body;
  const { rows: [teachingLoad] } = await pool.query(
    `INSERT INTO teaching_loads (group_id, discipline_id, teacher_id, planned_lessons)
     VALUES ($1, $2, $3, $4) RETURNING ${columns}`,
    [group_id, discipline_id, teacher_id, planned_lessons],
  );
  res.location(`${req.baseUrl}/${teachingLoad.id}`).status(201).json(teachingLoad);
}

export async function update(req, res) {
  const { group_id, discipline_id, teacher_id, planned_lessons } = req.body;
  const { rows: [teachingLoad] } = await pool.query(
    `UPDATE teaching_loads
     SET group_id = $1, discipline_id = $2, teacher_id = $3, planned_lessons = $4
     WHERE id = $5 RETURNING ${columns}`,
    [group_id, discipline_id, teacher_id, planned_lessons, res.locals.id],
  );
  if (!teachingLoad) return res.status(404).json({ error: 'Учебная нагрузка не найдена' });
  res.json(teachingLoad);
}

export async function remove(req, res) {
  const { rowCount } = await pool.query('DELETE FROM teaching_loads WHERE id = $1', [res.locals.id]);
  if (!rowCount) return res.status(404).json({ error: 'Учебная нагрузка не найдена' });
  res.status(204).end();
}
