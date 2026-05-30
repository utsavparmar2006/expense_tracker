import express from 'express';
import {
  getAllExpenseCategories,
  createExpenseCategory,
  deleteExpenseCategory,
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense
} from '../controllers/expenseController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mount JWT authenticated router paths for Expense Categories
router.get('/categories', authenticateToken, getAllExpenseCategories);
router.post('/categories', authenticateToken, createExpenseCategory);
router.delete('/categories/:id', authenticateToken, deleteExpenseCategory);

// Mount JWT authenticated router paths for Expenses
router.get('/', authenticateToken, getAllExpenses);
router.get('/:id', authenticateToken, getExpenseById);
router.post('/', authenticateToken, createExpense);
router.put('/:id', authenticateToken, updateExpense);
router.delete('/:id', authenticateToken, deleteExpense);

export default router;
