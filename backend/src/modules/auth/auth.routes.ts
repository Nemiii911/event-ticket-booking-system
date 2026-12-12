import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { loginSchema, registerSchema } from './auth.validators.js';
import { UserRepository } from './user.repository.js';

export function createAuthRouter(): Router {
  const router = Router();
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  router.post('/register', validateRequest(registerSchema), authController.register);
  router.post('/login', validateRequest(loginSchema), authController.login);

  return router;
}
