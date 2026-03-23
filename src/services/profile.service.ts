import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { IProfileService, UpdateProfileInput, UserPublic } from '../types/index.js';
import { BadRequestError, NotFoundError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export class ProfileService implements IProfileService {
  async getProfile(userId: number): Promise<UserPublic> {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
    });
    if (!user) throw new NotFoundError('User');
    return user as unknown as UserPublic;
  }

  async updateProfile(userId: number, data: UpdateProfileInput): Promise<UserPublic> {
    const user = await User.findByPk(userId);
    if (!user) throw new NotFoundError('User');

    await user.update(data);
    logger.info(`Profile updated for user ${userId}`);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
    };
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findByPk(userId);
    if (!user) throw new NotFoundError('User');

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) throw new BadRequestError('Current password is incorrect');

    await user.update({ password: await bcrypt.hash(newPassword, 10) });
    logger.info(`Password changed for user ${userId}`);
  }
}
