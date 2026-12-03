import fs from 'fs';
import path from 'path';
import { Sequelize } from 'sequelize';

const sqliteStorage = './data/funddemo.sqlite';

if (!process.env.POSTGRES_URL) {
  fs.mkdirSync(path.dirname(sqliteStorage), { recursive: true });
}

const sequelize = process.env.POSTGRES_URL
  ? new Sequelize(process.env.POSTGRES_URL, {
      dialect: 'postgres',
      dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
    })
  : new Sequelize({ dialect: 'sqlite', storage: sqliteStorage, logging: false });

const connectSequelize = async () => {
  try {
    await sequelize.authenticate();
    console.log(
      process.env.POSTGRES_URL
        ? '✅ Connected to PostgreSQL via Sequelize'
        : '✅ Connected to SQLite via Sequelize'
    );
    await sequelize.sync();
  } catch (error) {
    console.error('❌ Unable to connect to Sequelize DB:', error);
    process.exit(1);
  }
};

export { sequelize, connectSequelize };
export default sequelize;
