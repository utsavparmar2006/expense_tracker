import express from 'express';
import {
  getAllCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer
} from '../controllers/customerController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mount JWT authenticated router paths for customer CRM CRUD
router.get('/', authenticateToken, getAllCustomers);
router.post('/', authenticateToken, createCustomer);
router.put('/:id', authenticateToken, updateCustomer);
router.delete('/:id', authenticateToken, deleteCustomer);

export default router;
