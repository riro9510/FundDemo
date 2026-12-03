import { Request, Response, NextFunction } from 'express';
import * as auditService from '../services/audit.service.js';

const columns = [
  'seq',
  'timestamp',
  'actorId',
  'actorRole',
  'actorType',
  'action',
  'targetType',
  'targetId',
  'payload',
  'prevHash',
  'hash',
];

function csvCell(value: unknown) {
  const text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows: Record<string, unknown>[]) {
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(columns.map((column) => csvCell(row[column])).join(','));
  }
  return lines.join('\n');
}

const verify = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await auditService.verifyChain());
  } catch (error) {
    next(error);
  }
};

const exportLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const format = String(req.query.format ?? '');
    if (format !== 'json' && format !== 'csv') {
      res.status(400).json({ message: 'format must be json or csv' });
      return;
    }

    const rows = await auditService.list();
    if (format === 'json') {
      res.json(rows);
      return;
    }

    res.type('text/csv').send(toCsv(rows as Record<string, unknown>[]));
  } catch (error) {
    next(error);
  }
};

export default {
  verify,
  exportLogs,
};
