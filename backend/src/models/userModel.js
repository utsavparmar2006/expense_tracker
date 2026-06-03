import * as db from '../db.js';

/**
 * Find user by email (returns all fields, including hashed password for verification during login)
 * @param {string} email
 * @returns {Promise<object|null>}
 */
export async function findByEmail(email) {
  const queryText = 'SELECT * FROM users WHERE email = $1';
  const result = await db.query(queryText, [email.toLowerCase().trim()]);
  return result.rows[0] || null;
}

/**
 * Find user by ID (excludes the password field for security)
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export async function findById(id) {
  const queryText = `
    SELECT id, first_name, last_name, email, phone, role, profile_image, is_active, last_login, department, salary::double precision, hire_date, created_at, updated_at
    FROM users
    WHERE id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

/**
 * Register a new user with pre-hashed password
 * @param {object} userData
 * @returns {Promise<object>}
 */
export async function createUser({ first_name, last_name, email, phone, password, role, profile_image }) {
  const queryText = `
    INSERT INTO users (first_name, last_name, email, phone, password, role, profile_image)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, first_name, last_name, email, phone, role, profile_image, is_active, created_at
  `;
  
  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    email.toLowerCase().trim(),
    phone ? phone.trim() : null,
    password, // Expected to be pre-hashed securely
    role || 'employee',
    profile_image || null
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Update user last login timestamp
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function updateLastLogin(id) {
  const queryText = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}

/**
 * Update user profile details
 * @param {number} id
 * @param {object} userData
 * @returns {Promise<object>}
 */
export async function updateUser(id, { first_name, last_name, phone, profile_image }) {
  const queryText = `
    UPDATE users 
    SET first_name = $1, last_name = $2, phone = $3, profile_image = $4, updated_at = CURRENT_TIMESTAMP
    WHERE id = $5
    RETURNING id, first_name, last_name, email, phone, role, profile_image, is_active, created_at, updated_at
  `;
  
  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    phone ? phone.trim() : null,
    profile_image || null,
    id
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Find all corporate users/employees (excluding the password field for safety)
 * @returns {Promise<Array>}
 */
export async function findAllUsers() {
  const queryText = `
    SELECT id, first_name, last_name, email, phone, role, profile_image, is_active, last_login, department, salary::double precision, hire_date, created_at, updated_at
    FROM users
    ORDER BY first_name ASC, last_name ASC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Register a new employee with HR properties and pre-hashed password
 */
export async function createUserWithHR({
  first_name,
  last_name,
  email,
  phone,
  password,
  role,
  department,
  salary,
  hire_date,
  profile_image
}) {
  const queryText = `
    INSERT INTO users (
      first_name, last_name, email, phone, password, role, department, salary, hire_date, profile_image
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING id, first_name, last_name, email, phone, role, department, salary::double precision, hire_date, is_active, created_at
  `;
  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    email.toLowerCase().trim(),
    phone ? phone.trim() : null,
    password,
    role || 'employee',
    department ? department.trim() : 'Operations',
    salary ? parseFloat(salary) : 0,
    hire_date || new Date().toISOString().split('T')[0],
    profile_image || null
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Update employee with HR properties
 */
export async function updateUserWithHR(id, {
  first_name,
  last_name,
  phone,
  role,
  department,
  salary,
  hire_date,
  is_active,
  profile_image
}) {
  const queryText = `
    UPDATE users
    SET first_name = $1, last_name = $2, phone = $3, role = $4, department = $5, 
        salary = $6, hire_date = $7, is_active = $8, profile_image = $9, updated_at = CURRENT_TIMESTAMP
    WHERE id = $10
    RETURNING id, first_name, last_name, email, phone, role, department, salary::double precision, hire_date, is_active, created_at, updated_at
  `;
  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    phone ? phone.trim() : null,
    role || 'employee',
    department ? department.trim() : 'Operations',
    salary ? parseFloat(salary) : 0,
    hire_date || new Date().toISOString().split('T')[0],
    is_active === undefined ? true : is_active,
    profile_image || null,
    id
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Purge user record from database
 * @param {number} id
 * @returns {Promise<boolean>}
 */
export async function deleteUser(id) {
  const queryText = 'DELETE FROM users WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
