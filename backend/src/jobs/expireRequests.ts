import { expireDueRequests } from '../services/accessRequests.service.js';

export function startExpireRequestsJob() {
  const timer = setInterval(() => {
    expireDueRequests().catch((error) => {
      console.error('Failed to expire access requests:', error);
    });
  }, 30_000);
  timer.unref();
}
