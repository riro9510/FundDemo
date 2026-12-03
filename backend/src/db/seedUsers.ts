import bcrypt from 'bcrypt';
import Users from '../models/users.model.js';

const BCRYPT_COST = 12;

const samples = [
  { email: 'dev@funddemo.local', password: 'dev-demo-12', role: 'dev' },
  { email: 'lead@funddemo.local', password: 'lead-demo-12', role: 'lead' },
  { email: 'auditor@funddemo.local', password: 'auditor-demo-12', role: 'auditor' },
  { email: 'ai-agent@funddemo.local', password: 'agent-demo-12', role: 'ai-agent' },
];

export async function seedUsers() {
  const count = await Users.count();
  if (count > 0) {
    console.log(`User seed skipped, ${count} users already stored`);
    return;
  }

  await Users.bulkCreate(
    await Promise.all(
      samples.map(async (user) => ({
        email: user.email,
        password: await bcrypt.hash(user.password, BCRYPT_COST),
        role: user.role,
      }))
    )
  );

  console.log(`✅ Seeded ${samples.length} demo users`);
}
