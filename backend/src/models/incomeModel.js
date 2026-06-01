import * as db from '../db.js';

/**
 * ----------------------------------------------------
 * INCOME DB METHODS
 * ----------------------------------------------------
 */

export async function createIncome({
  order_id,
  source,
  amount,
  income_date,
  payment_method,
  notes,
  created_by
}) {
  const queryText = `
    INSERT INTO income (
      order_id, source, amount, income_date, payment_method, notes, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, order_id, source, amount::double precision, income_date, payment_method, notes, created_by, created_at, updated_at
  `;
  const values = [
    order_id ? parseInt(order_id) : null,
    source.trim(),
    parseFloat(amount),
    income_date,
    payment_method ? payment_method.trim() : null,
    notes ? notes.trim() : null,
    created_by || null
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

export async function findAllIncome() {
  const queryText = `
    SELECT i.id, i.order_id, i.source, i.amount::double precision, 
           i.income_date, i.payment_method, i.notes, i.created_by, i.created_at, i.updated_at,
           o.order_number,
           c.first_name as customer_first_name, c.last_name as customer_last_name
    FROM income i
    LEFT JOIN orders o ON o.id = i.order_id
    LEFT JOIN customers c ON c.id = o.customer_id
    ORDER BY i.income_date DESC, i.created_at DESC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

export async function findIncomeById(id) {
  const queryText = `
    SELECT i.id, i.order_id, i.source, i.amount::double precision, 
           i.income_date, i.payment_method, i.notes, i.created_by, i.created_at, i.updated_at,
           o.order_number,
           c.first_name as customer_first_name, c.last_name as customer_last_name
    FROM income i
    LEFT JOIN orders o ON o.id = i.order_id
    LEFT JOIN customers c ON c.id = o.customer_id
    WHERE i.id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

export async function updateIncome(id, {
  order_id,
  source,
  amount,
  income_date,
  payment_method,
  notes
}) {
  const queryText = `
    UPDATE income
    SET order_id = $1, source = $2, amount = $3, income_date = $4, 
        payment_method = $5, notes = $6, updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
    RETURNING id, order_id, source, amount::double precision, income_date, payment_method, notes, created_by, created_at, updated_at
  `;
  const values = [
    order_id ? parseInt(order_id) : null,
    source.trim(),
    parseFloat(amount),
    income_date,
    payment_method ? payment_method.trim() : null,
    notes ? notes.trim() : null,
    id
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

export async function deleteIncome(id) {
  const queryText = 'DELETE FROM income WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
