import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const AccessRequests = sequelize.define(
  'AccessRequests',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    requesterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    resource: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    ttlMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'denied', 'expired'),
      allowNull: false,
      defaultValue: 'pending',
    },
    approverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    actorType: {
      type: DataTypes.ENUM('human', 'ai-agent'),
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: 'access_requests',
  }
);

export default AccessRequests;
