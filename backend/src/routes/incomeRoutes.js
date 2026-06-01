import express from 'express';
import {
  getAllIncomes,
  getIncomeById,
  createIncome,
  updateIncome,
  deleteIncome
} from '../controllers/incomeController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mount JWT authenticated router paths for Incomes
router.get('/', authenticateToken, getAllIncomes);
router.get('/:id', authenticateToken, getIncomeById);
router.post('/', authenticateToken, createIncome);
router.put('/:id', authenticateToken, updateIncome);
router.delete('/:id', authenticateToken, deleteIncome);

export default router;
