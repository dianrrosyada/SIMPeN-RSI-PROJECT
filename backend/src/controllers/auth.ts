import { Request, Response } from 'express';
import * as authService from '../services/auth';
import { loginSchema } from '../schemas/auth';
import { parse } from '../utils/validate';
import { success } from '../utils/response';
import { currentUser, requestContext } from '../utils/format';

export const login = async (req: Request, res: Response): Promise<void> => {
  const input = parse(loginSchema, req.body);
  const result = await authService.login(input, requestContext(req));
  success(res, result, 'Login berhasil');
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  await authService.logout(currentUser(res), requestContext(req));
  success(res, null, 'Logout berhasil');
};

export const me = async (_req: Request, res: Response): Promise<void> => {
  success(res, authService.me(currentUser(res)), 'OK');
};
