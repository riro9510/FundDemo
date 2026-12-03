import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const Users = sequelize.define(
  'Users',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('dev', 'lead', 'auditor', 'ai-agent'),
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: 'users',
  }
);

export default Users;
