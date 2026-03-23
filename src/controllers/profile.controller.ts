import { Request, Response, NextFunction } from 'express';
import { IProfileService } from '../types/index.js';

export class ProfileController {
  constructor(private readonly profileService: IProfileService) {}

  getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.profileService.getProfile(req.user!.id);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.profileService.updateProfile(req.user!.id, req.body);
      res.json({ message: 'Profile updated successfully', user });
    } catch (err) {
      next(err);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { currentPassword, newPassword } = req.body;
      await this.profileService.changePassword(req.user!.id, currentPassword, newPassword);
      res.json({ message: 'Password changed successfully' });
    } catch (err) {
      next(err);
    }
  };
}
