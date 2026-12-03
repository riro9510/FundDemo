import mongoose from 'mongoose';
import pg from 'pg';

const { Pool } = pg;

export const connectDB = async () => {
  try {
    if (process.env.MONGO_URI && !process.env.POSTGRES_URL) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('✅ Connected to MongoDB');
    } else if (process.env.POSTGRES_URL) {
      const pool = new Pool({
        connectionString: process.env.POSTGRES_URL,
      });
      await pool.connect();
      console.log('✅ Connected to PostgreSQL');
    } else {
      console.warn('⚠️ No POSTGRES_URL specified, skipping DB connection');
    }
  } catch (err) {
    console.error('❌ DB Connection error:', err);
    process.exit(1);
  }
};
