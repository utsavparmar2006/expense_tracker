import express from 'express';
import { getReportSummary } from '../controllers/reportController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Mount JWT authenticated router paths for Executive Analytics
router.get('/summary', authenticateToken, getReportSummary);

export default router;
