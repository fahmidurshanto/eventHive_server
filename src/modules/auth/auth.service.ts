import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { findUserByEmail, insertUser, SafeUser } from './auth.repository';
import { LoginInput, SignupInput } from './auth.validation';

const SALT_ROUNDS = 10;

export const signupService = async (input: SignupInput): Promise<SafeUser> => {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  return insertUser({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: input.role,
  });
};

export const loginService = async (
  input: LoginInput
): Promise<{
  token: string;
  user: { id: number; name: string; email: string; role: string };
}> => {
  const user = await findUserByEmail(input.email);
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(input.password, user.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const signOptions: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, signOptions);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

