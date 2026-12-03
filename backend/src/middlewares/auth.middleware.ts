import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extendemos el Request para que typescript sepa que existirá req.user
declare module 'express-serve-static-core' {
  interface Request {
    user?: any;
    session?: {
      user?: any;
      [key: string]: any;
    };
  }
}

export const requirePendingMfa = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ message: 'Token required' });
      return;
    }

    jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
      if (err || !decoded || typeof decoded === 'string' || decoded.mfa !== 'pending') {
        res.status(401).json({ message: 'Pending MFA token required' });
        return;
      }
      req.user = decoded;
      next();
    });
  };
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    isAuthenticated()(req, res, () => {
      if (!roles.includes(req.user?.role)) {
        res.status(403).json({ message: 'Insufficient role' });
        return;
      }
      next();
    });
  };
};

export const isAuthenticated = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ message: 'Token required' });
      return;
    }

    jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
      if (err || !decoded || typeof decoded === 'string') {
        res.status(401).json({ message: 'Invalid or expired token' });
        return;
      }
      if (decoded.mfa === 'pending') {
        res.status(401).json({ message: 'MFA verification required' });
        return;
      }
      req.user = decoded;
      next();
    });
  };
};
