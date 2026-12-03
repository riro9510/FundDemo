import express from 'express';
import auditController from '../controllers/audit.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { errorHandler } from '../middlewares/error.middleware.js';

const router = express.Router();

router.get('/verify', requireRole('auditor', 'lead'), auditController.verify);
router.get('/export', requireRole('auditor'), auditController.exportLogs);

router.use(errorHandler);

export default router;
