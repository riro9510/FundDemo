import Donations from '../models/donations.model.js';
import { encrypt } from '../utils/crypto.js';

const samples = [
  { donorName: 'Ana Ruiz', donorEmail: 'ana.ruiz@example.com', amount: 25, currency: 'USD', description: 'Monthly education gift', paymentMethod: 'credit_card', status: 'completed' },
  { donorName: 'Luis Ortega', donorEmail: 'luis.ortega@example.com', amount: 50, currency: 'USD', description: 'Classroom supplies', paymentMethod: 'paypal', status: 'completed' },
  { donorName: 'María Chen', donorEmail: 'maria.chen@example.com', amount: 100, currency: 'USD', description: 'Scholarship fund', paymentMethod: 'bank_transfer', status: 'completed' },
  { donorName: 'James Patel', donorEmail: 'james.patel@example.com', amount: 15, currency: 'USD', description: 'Lunch program', paymentMethod: 'credit_card', status: 'pending' },
  { donorName: 'Sofia Alvarez', donorEmail: 'sofia.alvarez@example.com', amount: 75.5, currency: 'USD', description: 'Library books', paymentMethod: 'other', status: 'completed' },
  { donorName: 'Noah Williams', donorEmail: 'noah.williams@example.com', amount: 40, currency: 'USD', description: 'After-school club', paymentMethod: 'paypal', status: 'failed' },
  { donorName: 'Elena Vargas', donorEmail: 'elena.vargas@example.com', amount: 200, currency: 'USD', description: 'Science lab equipment', paymentMethod: 'bank_transfer', status: 'completed' },
  { donorName: 'Omar Haddad', donorEmail: 'omar.haddad@example.com', amount: 30, currency: 'USD', description: 'Field trip support', paymentMethod: 'credit_card', status: 'completed' },
  { donorName: 'Priya Shah', donorEmail: 'priya.shah@example.com', amount: 60, currency: 'USD', description: 'Art supplies', paymentMethod: 'paypal', status: 'pending' },
  { donorName: 'Diego Morales', donorEmail: 'diego.morales@example.com', amount: 18.25, currency: 'USD', description: 'Sports kits', paymentMethod: 'credit_card', status: 'completed' },
  { donorName: 'Hannah Brooks', donorEmail: 'hannah.brooks@example.com', amount: 120, currency: 'USD', description: 'Teacher grants', paymentMethod: 'bank_transfer', status: 'completed' },
  { donorName: 'Kenji Sato', donorEmail: 'kenji.sato@example.com', amount: 45, currency: 'USD', description: 'Music program', paymentMethod: 'other', status: 'completed' },
  { donorName: 'Camila Rossi', donorEmail: 'camila.rossi@example.com', amount: 10, currency: 'USD', description: 'Community garden', paymentMethod: 'paypal', status: 'failed' },
  { donorName: 'Ethan Clark', donorEmail: 'ethan.clark@example.com', amount: 85, currency: 'USD', description: 'Winter coats', paymentMethod: 'credit_card', status: 'completed' },
  { donorName: 'Fatima Nasser', donorEmail: 'fatima.nasser@example.com', amount: 250, currency: 'USD', description: 'Emergency relief', paymentMethod: 'bank_transfer', status: 'pending' },
  { donorName: 'Lucas Meyer', donorEmail: 'lucas.meyer@example.com', amount: 35, currency: 'USD', description: 'Coding club', paymentMethod: 'credit_card', status: 'completed' },
  { donorName: 'Isabel Romero', donorEmail: 'isabel.romero@example.com', amount: 55.75, currency: 'USD', description: 'Health clinic day', paymentMethod: 'paypal', status: 'completed' },
  { donorName: 'Owen Blake', donorEmail: 'owen.blake@example.com', amount: 20, currency: 'USD', description: 'School breakfast', paymentMethod: 'other', status: 'completed' },
  { donorName: 'Valentina Cruz', donorEmail: 'valentina.cruz@example.com', amount: 90, currency: 'USD', description: 'Tutoring hours', paymentMethod: 'credit_card', status: 'pending' },
  { donorName: 'Samuel Green', donorEmail: 'samuel.green@example.com', amount: 150, currency: 'USD', description: 'Year-end fund', paymentMethod: 'bank_transfer', status: 'completed' },
];

export async function seedDonations() {
  const count = await Donations.count();
  if (count > 0) {
    console.log(`Seed skipped, ${count} donations already stored`);
    return;
  }

  await Donations.bulkCreate(
    samples.map((donation) => ({
      ...donation,
      donorName: encrypt(donation.donorName),
      donorEmail: encrypt(donation.donorEmail),
      amount: encrypt(donation.amount.toFixed(2)),
      paymentMethod: encrypt(donation.paymentMethod),
    }))
  );

  console.log(`✅ Seeded ${samples.length} example donations`);
}
