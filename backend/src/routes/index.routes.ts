import { Router } from 'express';
const router = Router();
import donations from './donations.route.js';
import token from './token.route.js';
import auth from './auth.route.js';
import accessRequests from './accessRequests.route.js';

router.use('/donations', donations);
router.use('/token', token);
router.use('/auth', auth);
router.use('/access-requests', accessRequests);

export default router;
