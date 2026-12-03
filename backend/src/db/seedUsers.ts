import bcrypt from 'bcrypt';
import QRCode from 'qrcode';
import Users from '../models/users.model.js';
import { encrypt } from '../utils/crypto.js';
import { buildOtpAuthUrl, generateSecret } from '../utils/totp.js';

const BCRYPT_COST = 12;
const LEAD_EMAIL = 'lead@funddemo.local';

const samples = [
  { email: 'dev@funddemo.local', role: 'dev', passwordEnv: 'SEED_DEV_PASSWORD' },
  { email: LEAD_EMAIL, role: 'lead', passwordEnv: 'SEED_LEAD_PASSWORD' },
  { email: 'auditor@funddemo.local', role: 'auditor', passwordEnv: 'SEED_AUDITOR_PASSWORD' },
  { email: 'ai-agent@funddemo.local', role: 'ai-agent', passwordEnv: 'SEED_AGENT_PASSWORD' },
];

function seedPassword(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Set the demo seed passwords before creating users.`);
  }
  return value;
}

async function logLeadSecret(secret: string) {
  if (process.env.NODE_ENV === 'production') return;

  console.log(`Lead TOTP secret: ${secret}`);
  const qr = await QRCode.toString(buildOtpAuthUrl(LEAD_EMAIL, secret), {
    type: 'terminal',
    small: true,
  });
  console.log(qr);
}

export async function seedUsers() {
  await Users.sync({ alter: true });

  const count = await Users.count();
  if (count === 0) {
    const leadSecret = generateSecret();
    await Users.bulkCreate(
      await Promise.all(
        samples.map(async (user) => ({
          email: user.email,
          password: await bcrypt.hash(seedPassword(user.passwordEnv), BCRYPT_COST),
          role: user.role,
          totpSecret: user.role === 'lead' ? encrypt(leadSecret) : null,
          totpEnabled: user.role === 'lead',
        }))
      )
    );
    console.log(`✅ Seeded ${samples.length} demo users`);
    await logLeadSecret(leadSecret);
    return;
  }

  const lead = await Users.findOne({ where: { email: LEAD_EMAIL } });
  if (!lead || lead.get('totpEnabled')) {
    console.log(`User seed skipped, ${count} users already stored`);
    return;
  }

  const leadSecret = generateSecret();
  await lead.update({
    totpSecret: encrypt(leadSecret),
    totpEnabled: true,
  });
  console.log('✅ Enabled TOTP for the lead demo user');
  await logLeadSecret(leadSecret);
}
