import express from 'express';
import {
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from '../controllers/employeeController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mount JWT authenticated router paths for Employees HR CRM
router.get('/', authenticateToken, getAllEmployees);
router.post('/', authenticateToken, createEmployee);
router.put('/:id', authenticateToken, updateEmployee);
router.delete('/:id', authenticateToken, deleteEmployee);

export default router;
