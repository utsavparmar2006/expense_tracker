import * as db from '../db.js';

/**
 * Create a new product category
 * @param {object} param0
 * @returns {Promise<object>}
 */
export async function createCategory({ name, description, image_url, created_by }) {
  const queryText = `
    INSERT INTO categories (name, description, image_url, created_by)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, description, image_url, created_by, created_at, updated_at
  `;
  const result = await db.query(queryText, [
    name.trim(),
    description ? description.trim() : null,
    image_url || null,
    created_by
  ]);
  return result.rows[0];
}

/**
 * Retrieve all categories with dynamic user joins and product counts
 * @returns {Promise<object[]>}
 */
export async function findAllCategories() {
  const queryText = `
    SELECT c.id, c.name, c.description, c.image_url, c.created_by, c.created_at, c.updated_at,
           u.first_name as creator_first_name, u.last_name as creator_last_name,
           COALESCE(COUNT(p.id), 0)::integer as product_count
    FROM categories c
    LEFT JOIN users u ON c.created_by = u.id
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id, u.first_name, u.last_name
    ORDER BY c.name ASC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Find a specific category by ID
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export async function findCategoryById(id) {
  const queryText = `
    SELECT id, name, description, image_url, created_by, created_at, updated_at
    FROM categories
    WHERE id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

/**
 * Find a category by name (case-insensitive check)
 * @param {string} name
 * @returns {Promise<object|null>}
 */
export async function findCategoryByName(name) {
  const queryText = `
    SELECT id, name, description, image_url, created_by, created_at, updated_at
    FROM categories
    WHERE LOWER(name) = $1
  `;
  const result = await db.query(queryText, [name.toLowerCase().trim()]);
  return result.rows[0] || null;
}

/**
 * Update a category
 * @param {number} id
 * @param {object} param1
 * @returns {Promise<object>}
 */
export async function updateCategory(id, { name, description, image_url }) {
  const queryText = `
    UPDATE categories
    SET name = $1, description = $2, image_url = $3, updated_at = CURRENT_TIMESTAMP
    WHERE id = $4
    RETURNING id, name, description, image_url, created_by, created_at, updated_at
  `;
  const result = await db.query(queryText, [
    name.trim(),
    description ? description.trim() : null,
    image_url || null,
    id
  ]);
  return result.rows[0];
}

/**
 * Delete a category
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteCategory(id) {
  const queryText = 'DELETE FROM categories WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
