import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service.js';

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const setupTotp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.setupTotp(String(req.user.id));
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const verifyTotp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.verifyTotp(String(req.user.id), String(req.body.token ?? ''));
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const completeTotpLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.completeTotpLogin(String(req.user.id), String(req.body.token ?? ''));
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export default {
  login,
  setupTotp,
  verifyTotp,
  completeTotpLogin,
};
