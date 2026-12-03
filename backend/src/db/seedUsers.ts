import bcrypt from 'bcrypt';
import QRCode from 'qrcode';
import Users from '../models/users.model.js';
import { encrypt } from '../utils/crypto.js';
import { buildOtpAuthUrl, generateSecret } from '../utils/totp.js';

const BCRYPT_COST = 12;
const LEAD_EMAIL = 'lead@funddemo.local';

const samples = [
  { email: 'dev@funddemo.local', password: 'dev-demo-12', role: 'dev' },
  { email: LEAD_EMAIL, password: 'lead-demo-12', role: 'lead' },
  { email: 'auditor@funddemo.local', password: 'auditor-demo-12', role: 'auditor' },
  { email: 'ai-agent@funddemo.local', password: 'agent-demo-12', role: 'ai-agent' },
];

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
          password: await bcrypt.hash(user.password, BCRYPT_COST),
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
