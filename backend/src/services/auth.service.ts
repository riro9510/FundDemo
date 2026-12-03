import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import Users from '../models/users.model.js';
import { decrypt, encrypt } from '../utils/crypto.js';
import { buildOtpAuthUrl, generateSecret, verifyToken } from '../utils/totp.js';

type AuthError = Error & { status?: number };

function authError(message: string, status: number) {
  const error = new Error(message) as AuthError;
  error.status = status;
  return error;
}

function signFullToken(user: { get: (key: string) => unknown }) {
  return jwt.sign(
    { id: user.get('id'), email: user.get('email'), role: user.get('role') },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );
}

function signPendingToken(user: { get: (key: string) => unknown }) {
  return jwt.sign(
    { id: user.get('id'), email: user.get('email'), role: user.get('role'), mfa: 'pending' },
    process.env.JWT_SECRET!,
    { expiresIn: '5m' }
  );
}

async function findUser(userId: string) {
  const user = await Users.findByPk(userId);
  if (!user) {
    throw authError('User not found', 401);
  }
  return user;
}

function secretOf(user: { get: (key: string) => unknown }) {
  const stored = user.get('totpSecret');
  if (!stored) {
    throw authError('TOTP is not set up', 400);
  }
  return decrypt(String(stored));
}

export const login = async (data: { email: string; password: string }) => {
  const user = await Users.findOne({ where: { email: data.email } });
  if (!user) {
    throw authError('Invalid email or password', 401);
  }

  const matches = await bcrypt.compare(data.password, String(user.get('password')));
  if (!matches) {
    throw authError('Invalid email or password', 401);
  }

  if (user.get('totpEnabled')) {
    return { token: signPendingToken(user), mfa: 'pending' as const };
  }

  return { token: signFullToken(user) };
};

export const setupTotp = async (userId: string) => {
  const user = await findUser(userId);
  const secret = generateSecret();
  await user.update({ totpSecret: encrypt(secret), totpEnabled: false });
  const qr = await QRCode.toDataURL(buildOtpAuthUrl(String(user.get('email')), secret));
  return { qr };
};

export const verifyTotp = async (userId: string, token: string) => {
  const user = await findUser(userId);
  if (!verifyToken(token, secretOf(user))) {
    throw authError('Invalid TOTP code', 401);
  }
  await user.update({ totpEnabled: true });
  return { totpEnabled: true };
};

export const completeTotpLogin = async (userId: string, token: string) => {
  const user = await findUser(userId);
  if (!user.get('totpEnabled')) {
    throw authError('TOTP is not enabled', 401);
  }
  if (!verifyToken(token, secretOf(user))) {
    throw authError('Invalid TOTP code', 401);
  }
  return { token: signFullToken(user) };
};

export const validUser = async (data: { userId: string }): Promise<boolean> => {
  const user = await Users.findByPk(data.userId);
  return Boolean(user);
};
