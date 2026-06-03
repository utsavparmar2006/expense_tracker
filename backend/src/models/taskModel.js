import * as db from '../db.js';

/**
 * Create a new task
 * @param {object} param0
 * @returns {Promise<object>}
 */
export async function createTask({ title, description, status, priority, due_date, assigned_to, created_by }) {
  const queryText = `
    INSERT INTO tasks (title, description, status, priority, due_date, assigned_to, created_by)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, title, description, status, priority, due_date, assigned_to, created_by, created_at, updated_at
  `;
  const result = await db.query(queryText, [
    title.trim(),
    description ? description.trim() : null,
    status || 'todo',
    priority || 'medium',
    due_date || null,
    assigned_to || null,
    created_by || null
  ]);
  return result.rows[0];
}

/**
 * Retrieve all tasks with assignee and creator information
 * @returns {Promise<object[]>}
 */
export async function findAllTasks() {
  const queryText = `
    SELECT t.id, t.title, t.description, t.status, t.priority, t.due_date, 
           t.assigned_to, t.created_by, t.created_at, t.updated_at,
           u_assigned.first_name as assignee_first_name, u_assigned.last_name as assignee_last_name,
           u_assigned.email as assignee_email, u_assigned.department as assignee_department, 
           u_assigned.profile_image as assignee_profile_image,
           u_created.first_name as creator_first_name, u_created.last_name as creator_last_name
    FROM tasks t
    LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
    LEFT JOIN users u_created ON t.created_by = u_created.id
    ORDER BY t.due_date ASC NULLS LAST, t.created_at DESC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Find a specific task by ID
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export async function findTaskById(id) {
  const queryText = `
    SELECT t.id, t.title, t.description, t.status, t.priority, t.due_date, 
           t.assigned_to, t.created_by, t.created_at, t.updated_at,
           u_assigned.first_name as assignee_first_name, u_assigned.last_name as assignee_last_name,
           u_created.first_name as creator_first_name, u_created.last_name as creator_last_name
    FROM tasks t
    LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
    LEFT JOIN users u_created ON t.created_by = u_created.id
    WHERE t.id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

/**
 * Update a task
 * @param {number} id
 * @param {object} param1
 * @returns {Promise<object>}
 */
export async function updateTask(id, { title, description, status, priority, due_date, assigned_to }) {
  const queryText = `
    UPDATE tasks
    SET title = COALESCE($1, title),
        description = COALESCE($2, description),
        status = COALESCE($3, status),
        priority = COALESCE($4, priority),
        due_date = COALESCE($5, due_date),
        assigned_to = COALESCE($6, assigned_to),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
    RETURNING id, title, description, status, priority, due_date, assigned_to, created_by, created_at, updated_at
  `;
  const result = await db.query(queryText, [
    title !== undefined ? (title ? title.trim() : '') : null,
    description !== undefined ? (description ? description.trim() : null) : null,
    status !== undefined ? status : null,
    priority !== undefined ? priority : null,
    due_date !== undefined ? due_date : null,
    assigned_to !== undefined ? assigned_to : null,
    id
  ]);
  return result.rows[0];
}

/**
 * Delete a task
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteTask(id) {
  const queryText = 'DELETE FROM tasks WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
