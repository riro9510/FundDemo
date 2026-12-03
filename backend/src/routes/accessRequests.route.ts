import express from 'express';
import accessRequestsController from '../controllers/accessRequests.controller.js';
import { isAuthenticated, requireRole } from '../middlewares/auth.middleware.js';
import { errorHandler } from '../middlewares/error.middleware.js';

const router = express.Router();

router.post('/', isAuthenticated(), accessRequestsController.create);
router.get('/', requireRole('lead', 'auditor'), accessRequestsController.list);
router.post('/:id/approve', requireRole('lead'), accessRequestsController.approve);
router.post('/:id/deny', requireRole('lead'), accessRequestsController.deny);

router.use(errorHandler);

export default router;
