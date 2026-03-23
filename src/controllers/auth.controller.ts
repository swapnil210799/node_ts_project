import { Request, Response, NextFunction } from 'express';
import { IAuthService } from '../types/index.js';

// Open/Closed Principle: controller is open for extension (swap service) but closed for modification
export class AuthController {
  constructor(private readonly authService: IAuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.register(req.body);
      res.status(201).json({ message: 'User registered successfully', ...result });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);
      res.json({ message: 'Login successful', ...result });
    } catch (err) {
      next(err);
    }
  };
}
