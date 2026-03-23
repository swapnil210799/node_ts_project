import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { IAuthService, RegisterInput, LoginInput, UserPublic } from '../types/index.js';
import { ConflictError, UnauthorizedError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export class AuthService implements IAuthService {
  async register(data: RegisterInput): Promise<{ token: string; user: UserPublic }> {
    const existing = await User.findOne({ where: { email: data.email } });
    if (existing) {
      throw new ConflictError('User already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await User.create({ ...data, password: hashedPassword });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '24h' }
    );

    logger.info(`New user registered: ${user.email}`);

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  async login(data: LoginInput): Promise<{ token: string; user: UserPublic }> {
    const user = await User.findOne({ where: { email: data.email } });
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isValid = await bcrypt.compare(data.password, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '24h' }
    );

    logger.info(`User logged in: ${user.email}`);

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }
}
