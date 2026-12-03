import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const AuditLogs = sequelize.define(
  'AuditLogs',
  {
    seq: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    timestamp: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    actorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    actorRole: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    actorType: {
      type: DataTypes.ENUM('human', 'ai-agent', 'system'),
      allowNull: false,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    targetType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    targetId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    payload: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    prevHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    hash: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
  },
  {
    timestamps: false,
    tableName: 'audit_logs',
  }
);

export default AuditLogs;
