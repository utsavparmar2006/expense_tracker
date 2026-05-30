import * as Expense from '../models/expenseModel.js';

/**
 * ----------------------------------------------------
 * EXPENSE CATEGORIES CONTROLLERS
 * ----------------------------------------------------
 */

export async function getAllExpenseCategories(req, res) {
  try {
    const categories = await Expense.findAllExpenseCategories();
    res.status(200).json({
      status: 'success',
      categories
    });
  } catch (err) {
    console.error('Failed to retrieve expense categories:', err);
    res.status(500).json({ error: 'Server error retrieving expense categories.' });
  }
}

export async function createExpenseCategory(req, res) {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Expense category name is a required field.' });
  }

  try {
    const newCategory = await Expense.createExpenseCategory({ name, description });
    res.status(201).json({
      status: 'success',
      message: 'Expense category created successfully!',
      category: newCategory
    });
  } catch (err) {
    console.error('Failed to create expense category:', err);
    res.status(500).json({ error: 'Server error creating expense category.' });
  }
}

export async function deleteExpenseCategory(req, res) {
  const { id } = req.params;

  try {
    const deleted = await Expense.deleteExpenseCategory(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Expense category not found.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Expense category deleted successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete expense category:', err);
    res.status(500).json({ error: 'Server error deleting expense category.' });
  }
}

/**
 * ----------------------------------------------------
 * EXPENSES CONTROLLERS
 * ----------------------------------------------------
 */

export async function getAllExpenses(req, res) {
  try {
    const expenses = await Expense.findAllExpenses();
    res.status(200).json({
      status: 'success',
      expenses
    });
  } catch (err) {
    console.error('Failed to retrieve expenses:', err);
    res.status(500).json({ error: 'Server error retrieving corporate expenses.' });
  }
}

export async function getExpenseById(req, res) {
  const { id } = req.params;

  try {
    const expense = await Expense.findExpenseById(id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    res.status(200).json({
      status: 'success',
      expense
    });
  } catch (err) {
    console.error('Failed to retrieve expense by ID:', err);
    res.status(500).json({ error: 'Server error retrieving expense details.' });
  }
}

export async function createExpense(req, res) {
  const {
    expense_category_id,
    title,
    description,
    amount,
    expense_date,
    payment_method,
    receipt_image,
    vendor_name,
    status
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Expense title is required.' });
  }
  if (amount === undefined || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Expense amount must be a positive number.' });
  }
  if (!expense_date) {
    return res.status(400).json({ error: 'Expense date is required.' });
  }

  try {
    const newExpense = await Expense.createExpense({
      expense_category_id: expense_category_id || null,
      title,
      description,
      amount,
      expense_date,
      payment_method,
      receipt_image: receipt_image || null,
      vendor_name,
      status: status || 'approved',
      created_by: req.user ? req.user.id : null
    });

    res.status(201).json({
      status: 'success',
      message: 'Corporate expense logged successfully!',
      expense: newExpense
    });
  } catch (err) {
    console.error('Failed to log expense:', err);
    res.status(500).json({ error: 'Server error logging corporate expense.' });
  }
}

export async function updateExpense(req, res) {
  const { id } = req.params;
  const {
    expense_category_id,
    title,
    description,
    amount,
    expense_date,
    payment_method,
    receipt_image,
    vendor_name,
    status
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Expense title is required.' });
  }
  if (amount === undefined || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Expense amount must be a positive number.' });
  }
  if (!expense_date) {
    return res.status(400).json({ error: 'Expense date is required.' });
  }

  try {
    const existing = await Expense.findExpenseById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const updated = await Expense.updateExpense(id, {
      expense_category_id,
      title,
      description,
      amount,
      expense_date,
      payment_method,
      receipt_image: receipt_image || null,
      vendor_name,
      status
    });

    res.status(200).json({
      status: 'success',
      message: 'Expense record updated successfully!',
      expense: updated
    });
  } catch (err) {
    console.error('Failed to update expense record:', err);
    res.status(500).json({ error: 'Server error updating corporate expense record.' });
  }
}

export async function deleteExpense(req, res) {
  const { id } = req.params;

  try {
    const existing = await Expense.findExpenseById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const deleted = await Expense.deleteExpense(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete expense record.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Expense record purged successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete expense record:', err);
    res.status(500).json({ error: 'Server error deleting corporate expense record.' });
  }
}
