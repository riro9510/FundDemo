import AuditLogs from '../models/auditLogs.model.js';
import { expireDueRequests } from '../services/accessRequests.service.js';

export async function startExpireRequestsJob() {
  await AuditLogs.sync({ alter: true });
  const timer = setInterval(() => {
    expireDueRequests().catch((error) => {
      console.error('Failed to expire access requests:', error);
    });
  }, 30_000);
  timer.unref();
}
