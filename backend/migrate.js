import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = process.env.POSTGRES_URL
  ? new Sequelize(process.env.POSTGRES_URL, {
      dialect: 'postgres',
      dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
    })
  : new Sequelize({ dialect: 'sqlite', storage: './data/funddemo.sqlite', logging: false });

async function createTable() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado a la DB');
    
    // SQL directo para crear la tabla
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS donations (
        id SERIAL PRIMARY KEY,
        "donorName" TEXT NOT NULL,
        "donorEmail" TEXT NOT NULL,
        amount TEXT NOT NULL,
        currency VARCHAR(10) DEFAULT 'USD',
        description TEXT,
        "paymentMethod" TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
        "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    console.log('✅ Tabla "donations" creada/existe');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTable();