import { Router } from 'express';
import { validateRequest } from '../../middleware/validate.middleware';
import { login, signup } from './auth.controller';
import { loginSchema, signupSchema } from './auth.validation';

const router = Router();

// POST /api/v1/auth/signup
router.post('/signup', validateRequest({ body: signupSchema }), signup);

// POST /api/v1/auth/login
router.post('/login', validateRequest({ body: loginSchema }), login);

export default router;

