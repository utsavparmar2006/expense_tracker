import * as db from '../db.js';

/**
 * ----------------------------------------------------
 * EXPENSE CATEGORIES DB METHODS
 * ----------------------------------------------------
 */

export async function createExpenseCategory({ name, description }) {
  const queryText = `
    INSERT INTO expense_categories (name, description)
    VALUES ($1, $2)
    RETURNING id, name, description, created_at
  `;
  const values = [name.trim(), description ? description.trim() : null];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

export async function findAllExpenseCategories() {
  const queryText = `
    SELECT id, name, description, created_at
    FROM expense_categories
    ORDER BY name ASC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

export async function deleteExpenseCategory(id) {
  const queryText = 'DELETE FROM expense_categories WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}

/**
 * ----------------------------------------------------
 * EXPENSES DB METHODS
 * ----------------------------------------------------
 */

export async function createExpense({
  expense_category_id,
  title,
  description,
  amount,
  expense_date,
  payment_method,
  receipt_image,
  vendor_name,
  status,
  created_by
}) {
  const queryText = `
    INSERT INTO expenses (
      expense_category_id, title, description, amount, 
      expense_date, payment_method, receipt_image, vendor_name, status, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING id, expense_category_id, title, description, amount::double precision, 
              expense_date, payment_method, receipt_image, vendor_name, status, created_by, 
              created_at, updated_at
  `;
  const values = [
    expense_category_id ? parseInt(expense_category_id) : null,
    title.trim(),
    description ? description.trim() : null,
    parseFloat(amount),
    expense_date,
    payment_method ? payment_method.trim() : null,
    receipt_image || null,
    vendor_name ? vendor_name.trim() : null,
    status || 'approved',
    created_by || null
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

export async function findAllExpenses() {
  const queryText = `
    SELECT e.id, e.expense_category_id, e.title, e.description, 
           e.amount::double precision, e.expense_date, e.payment_method, 
           e.receipt_image, e.vendor_name, e.status, e.created_by, e.created_at, e.updated_at,
           ec.name as category_name
    FROM expenses e
    LEFT JOIN expense_categories ec ON ec.id = e.expense_category_id
    ORDER BY e.expense_date DESC, e.created_at DESC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

export async function findExpenseById(id) {
  const queryText = `
    SELECT e.id, e.expense_category_id, e.title, e.description, 
           e.amount::double precision, e.expense_date, e.payment_method, 
           e.receipt_image, e.vendor_name, e.status, e.created_by, e.created_at, e.updated_at,
           ec.name as category_name
    FROM expenses e
    LEFT JOIN expense_categories ec ON ec.id = e.expense_category_id
    WHERE e.id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

export async function updateExpense(id, {
  expense_category_id,
  title,
  description,
  amount,
  expense_date,
  payment_method,
  receipt_image,
  vendor_name,
  status
}) {
  const queryText = `
    UPDATE expenses
    SET expense_category_id = $1, title = $2, description = $3, amount = $4, 
        expense_date = $5, payment_method = $6, receipt_image = $7, vendor_name = $8, 
        status = $9, updated_at = CURRENT_TIMESTAMP
    WHERE id = $10
    RETURNING id, expense_category_id, title, description, amount::double precision, 
              expense_date, payment_method, receipt_image, vendor_name, status, created_by, 
              created_at, updated_at
  `;
  const values = [
    expense_category_id ? parseInt(expense_category_id) : null,
    title.trim(),
    description ? description.trim() : null,
    parseFloat(amount),
    expense_date,
    payment_method ? payment_method.trim() : null,
    receipt_image || null,
    vendor_name ? vendor_name.trim() : null,
    status || 'approved',
    id
  ];
  const result = await db.query(queryText, values);
  return result.rows[0];
}

export async function deleteExpense(id) {
  const queryText = 'DELETE FROM expenses WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
