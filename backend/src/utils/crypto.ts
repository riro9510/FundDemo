import crypto from 'crypto';
const SECRET = process.env.AES_SECRET!;

export function encrypt(text: string) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(SECRET, salt, 32);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [salt, iv, tag, enc].map(b => b.toString('hex')).join(':');
}

export function decrypt(payload: string) {
  const [salt, iv, tag, enc] = payload.split(':').map(h => Buffer.from(h, 'hex'));
  if (!salt || !iv || !tag || !enc) {
    throw new Error('Invalid encrypted payload');
  }
  const key = crypto.scryptSync(SECRET, salt, 32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}
