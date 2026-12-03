import express from 'express';
import authController from '../controllers/auth.controller.js';
import { isAuthenticated, requirePendingMfa } from '../middlewares/auth.middleware.js';
import { errorHandler } from '../middlewares/error.middleware.js';

const router = express.Router();

router.post('/login', authController.login);
router.post('/totp/setup', isAuthenticated(), authController.setupTotp);
router.post('/totp/verify', isAuthenticated(), authController.verifyTotp);
router.post('/totp/login', requirePendingMfa(), authController.completeTotpLogin);

router.use(errorHandler);

export default router;
