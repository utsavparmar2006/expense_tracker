import * as Income from '../models/incomeModel.js';

export async function getAllIncomes(req, res) {
  try {
    const incomes = await Income.findAllIncome();
    res.status(200).json({
      status: 'success',
      incomes
    });
  } catch (err) {
    console.error('Failed to retrieve corporate incomes:', err);
    res.status(500).json({ error: 'Server error retrieving corporate incomes.' });
  }
}

export async function getIncomeById(req, res) {
  const { id } = req.params;

  try {
    const income = await Income.findIncomeById(id);
    if (!income) {
      return res.status(404).json({ error: 'Income log not found.' });
    }

    res.status(200).json({
      status: 'success',
      income
    });
  } catch (err) {
    console.error('Failed to retrieve income details:', err);
    res.status(500).json({ error: 'Server error retrieving corporate income details.' });
  }
}

export async function createIncome(req, res) {
  const {
    order_id,
    source,
    amount,
    income_date,
    payment_method,
    notes
  } = req.body;

  if (!source || !source.trim()) {
    return res.status(400).json({ error: 'Income source/title is a required field.' });
  }
  if (amount === undefined || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Income amount must be a positive number.' });
  }
  if (!income_date) {
    return res.status(400).json({ error: 'Income transaction date is required.' });
  }

  try {
    const newIncome = await Income.createIncome({
      order_id: order_id || null,
      source,
      amount,
      income_date,
      payment_method,
      notes,
      created_by: req.user ? req.user.id : null
    });

    res.status(201).json({
      status: 'success',
      message: 'Corporate income logged successfully!',
      income: newIncome
    });
  } catch (err) {
    console.error('Failed to log corporate income:', err);
    res.status(500).json({ error: 'Server error logging corporate income transaction.' });
  }
}

export async function updateIncome(req, res) {
  const { id } = req.params;
  const {
    order_id,
    source,
    amount,
    income_date,
    payment_method,
    notes
  } = req.body;

  if (!source || !source.trim()) {
    return res.status(400).json({ error: 'Income source/title is a required field.' });
  }
  if (amount === undefined || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Income amount must be a positive number.' });
  }
  if (!income_date) {
    return res.status(400).json({ error: 'Income transaction date is required.' });
  }

  try {
    const existing = await Income.findIncomeById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Income record not found.' });
    }

    const updated = await Income.updateIncome(id, {
      order_id,
      source,
      amount,
      income_date,
      payment_method,
      notes
    });

    res.status(200).json({
      status: 'success',
      message: 'Income record updated successfully!',
      income: updated
    });
  } catch (err) {
    console.error('Failed to update income record:', err);
    res.status(500).json({ error: 'Server error updating corporate income record.' });
  }
}

export async function deleteIncome(req, res) {
  const { id } = req.params;

  try {
    const existing = await Income.findIncomeById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Income record not found.' });
    }

    const deleted = await Income.deleteIncome(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete income record.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Income record purged successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete income record:', err);
    res.status(500).json({ error: 'Server error deleting corporate income record.' });
  }
}
