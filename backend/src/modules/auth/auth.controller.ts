import { NextFunction, Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './auth.validators.js';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.authService.register(req.body as RegisterDto);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };
}
