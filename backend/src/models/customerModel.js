import * as db from '../db.js';

/**
 * Register a new customer in CRM
 */
export async function createCustomer({
  first_name,
  last_name,
  email,
  phone,
  address,
  city,
  state,
  country,
  postal_code
}) {
  const queryText = `
    INSERT INTO customers (
      first_name, last_name, email, phone, 
      address, city, state, country, postal_code
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING id, first_name, last_name, email, phone, 
              address, city, state, country, postal_code, 
              created_at, updated_at
  `;

  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    email ? email.trim() : null,
    phone ? phone.trim() : null,
    address ? address.trim() : null,
    city ? city.trim() : null,
    state ? state.trim() : null,
    country ? country.trim() : null,
    postal_code ? postal_code.trim() : null
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Retrieve all customers joined with purchase count and total expenditure
 */
export async function findAllCustomers() {
  // Check if the orders table exists in the database
  const checkTableQuery = `
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'orders'
    );
  `;
  const checkResult = await db.query(checkTableQuery);
  const ordersTableExists = checkResult.rows[0]?.exists;

  let queryText;
  if (ordersTableExists) {
    queryText = `
      SELECT c.id, c.first_name, c.last_name, c.email, c.phone, 
             c.address, c.city, c.state, c.country, c.postal_code, 
             c.created_at, c.updated_at,
             COALESCE(COUNT(o.id), 0)::integer as order_count,
             COALESCE(SUM(o.total_amount), 0)::double precision as total_spent
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id
      ORDER BY c.first_name ASC, c.last_name ASC
    `;
  } else {
    queryText = `
      SELECT id, first_name, last_name, email, phone, 
             address, city, state, country, postal_code, 
             created_at, updated_at,
             0::integer as order_count,
             0.0::double precision as total_spent
      FROM customers
      ORDER BY first_name ASC, last_name ASC
    `;
  }

  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Find a specific customer by ID
 */
export async function findCustomerById(id) {
  const queryText = `
    SELECT id, first_name, last_name, email, phone, 
           address, city, state, country, postal_code, 
           created_at, updated_at
    FROM customers
    WHERE id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

/**
 * Update an existing customer record
 */
export async function updateCustomer(id, {
  first_name,
  last_name,
  email,
  phone,
  address,
  city,
  state,
  country,
  postal_code
}) {
  const queryText = `
    UPDATE customers
    SET first_name = $1, last_name = $2, email = $3, phone = $4, 
        address = $5, city = $6, state = $7, country = $8, postal_code = $9, 
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $10
    RETURNING id, first_name, last_name, email, phone, 
              address, city, state, country, postal_code, 
              created_at, updated_at
  `;

  const values = [
    first_name.trim(),
    last_name ? last_name.trim() : null,
    email ? email.trim() : null,
    phone ? phone.trim() : null,
    address ? address.trim() : null,
    city ? city.trim() : null,
    state ? state.trim() : null,
    country ? country.trim() : null,
    postal_code ? postal_code.trim() : null,
    id
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Delete a customer from CRM
 */
export async function deleteCustomer(id) {
  const queryText = 'DELETE FROM customers WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
