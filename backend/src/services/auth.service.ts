import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import Users from '../models/users.model.js';
import { decrypt, encrypt } from '../utils/crypto.js';
import { buildOtpAuthUrl, generateSecret, verifyToken } from '../utils/totp.js';
import { record } from './audit.service.js';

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

function actorFrom(user: { get: (key: string) => unknown }) {
  const role = String(user.get('role'));
  return {
    actorId: Number(user.get('id')),
    actorRole: role,
    actorType: role === 'ai-agent' ? ('ai-agent' as const) : ('human' as const),
  };
}

export const login = async (data: { email: string; password: string }) => {
  const user = await Users.findOne({ where: { email: data.email } });
  if (!user) {
    await record({
      actorId: null,
      actorRole: null,
      actorType: 'human',
      action: 'login.failure',
      targetType: 'user',
      targetId: null,
      payload: { email: data.email },
    });
    throw authError('Invalid email or password', 401);
  }

  const actor = actorFrom(user);
  const matches = await bcrypt.compare(data.password, String(user.get('password')));
  if (!matches) {
    await record({
      ...actor,
      action: 'login.failure',
      targetType: 'user',
      targetId: String(user.get('id')),
      payload: { email: data.email },
    });
    throw authError('Invalid email or password', 401);
  }

  const mfa = user.get('totpEnabled') ? 'pending' : 'complete';
  await record({
    ...actor,
    action: 'login.success',
    targetType: 'user',
    targetId: String(user.get('id')),
    payload: { mfa },
  });

  if (mfa === 'pending') {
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
  if (!/^\d{6}$/.test(token) || !verifyToken(token, secretOf(user))) {
    throw authError('Invalid TOTP code', 401);
  }
  await user.update({ totpEnabled: true });
  return { totpEnabled: true };
};

export const completeTotpLogin = async (userId: string, token: string) => {
  const user = await findUser(userId);
  const actor = actorFrom(user);
  if (!user.get('totpEnabled')) {
    throw authError('TOTP is not enabled', 401);
  }
  if (!/^\d{6}$/.test(token) || !verifyToken(token, secretOf(user))) {
    await record({
      ...actor,
      action: 'totp.login.failure',
      targetType: 'user',
      targetId: String(user.get('id')),
      payload: { email: user.get('email') },
    });
    throw authError('Invalid TOTP code', 401);
  }
  await record({
    ...actor,
    action: 'totp.login.success',
    targetType: 'user',
    targetId: String(user.get('id')),
    payload: { email: user.get('email') },
  });
  return { token: signFullToken(user) };
};

export const validUser = async (data: { userId: string }): Promise<boolean> => {
  const user = await Users.findByPk(data.userId);
  return Boolean(user);
};
