import { Router } from 'express';
const router = Router();
import donations from './donations.route.js';
import token from './token.route.js';
import auth from './auth.route.js';

router.use('/donations', donations);
router.use('/token', token);
router.use('/auth', auth);

export default router;
