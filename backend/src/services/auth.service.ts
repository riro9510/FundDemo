import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Users from '../models/users.model.js';

export const login = async (data: { email: string; password: string }) => {
  const user = await Users.findOne({ where: { email: data.email } });
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const passwordHash = String(user.get('password'));
  const matches = await bcrypt.compare(data.password, passwordHash);
  if (!matches) {
    throw new Error('Invalid email or password');
  }

  const token = jwt.sign(
    { id: user.get('id'), email: user.get('email'), role: user.get('role') },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );
  return token;
};

export const validUser = async (data: { userId: string }): Promise<boolean> => {
  const user = await Users.findByPk(data.userId);
  return Boolean(user);
};
