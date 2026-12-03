import { Op } from 'sequelize';
import AccessRequests from '../models/accessRequests.model.js';
import Users from '../models/users.model.js';
import { record } from './audit.service.js';
import { decrypt } from '../utils/crypto.js';
import { verifyToken } from '../utils/totp.js';

type ServiceError = Error & { status?: number };

function serviceError(message: string, status: number) {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function expireDueRequests() {
  const due = await AccessRequests.findAll({
    where: {
      status: 'pending',
      expiresAt: { [Op.lte]: new Date() },
    },
  });

  for (const request of due) {
    const [updated] = await AccessRequests.update(
      { status: 'expired' },
      { where: { id: request.get('id'), status: 'pending' } }
    );
    if (!updated) continue;

    await record({
      actorId: null,
      actorRole: 'system',
      actorType: 'system',
      action: 'access_request.expire',
      targetType: 'access_request',
      targetId: String(request.get('id')),
      payload: {
        requesterId: request.get('requesterId'),
        resource: request.get('resource'),
      },
    });
  }
}

async function assertFreshTotp(userId: string, token: string) {
  if (!/^\d{6}$/.test(token)) {
    throw serviceError('Invalid TOTP code', 401);
  }
  const user = await Users.findByPk(userId);
  if (!user || !user.get('totpEnabled') || !user.get('totpSecret')) {
    throw serviceError('TOTP is not enabled', 401);
  }
  if (!verifyToken(token, decrypt(String(user.get('totpSecret'))))) {
    throw serviceError('Invalid TOTP code', 401);
  }
}

async function decide(
  id: string,
  approver: { id: string; role: string },
  token: string,
  status: 'approved' | 'denied'
) {
  if (approver.role === 'ai-agent') {
    throw serviceError('An AI agent cannot approve requests', 403);
  }

  await expireDueRequests();
  const request = await AccessRequests.findByPk(id);
  if (!request) {
    throw serviceError('Access request not found', 404);
  }
  if (request.get('status') === 'expired') {
    throw serviceError('Access request has expired', 409);
  }
  if (request.get('status') !== 'pending') {
    throw serviceError('Access request is no longer pending', 409);
  }
  if (String(request.get('requesterId')) === String(approver.id)) {
    throw serviceError('You cannot decide your own request', 403);
  }

  await assertFreshTotp(approver.id, token);
  await request.update({
    status,
    approverId: approver.id,
    approvedAt: status === 'approved' ? new Date() : null,
  });
  await record({
    actorId: Number(approver.id),
    actorRole: approver.role,
    actorType: approver.role === 'ai-agent' ? 'ai-agent' : 'human',
    action: status === 'approved' ? 'access_request.approve' : 'access_request.deny',
    targetType: 'access_request',
    targetId: String(request.get('id')),
    payload: { requesterId: request.get('requesterId') },
  });
  return request;
}

const create = async (data: {
  requesterId: number;
  role: string;
  resource: string;
  reason: string;
  ttlMinutes: number;
}) => {
  const resource = data.resource?.trim();
  const reason = data.reason?.trim();
  const ttlMinutes = Number(data.ttlMinutes);
  if (!resource || !reason || !Number.isInteger(ttlMinutes) || ttlMinutes <= 0) {
    throw serviceError('resource, reason, and a positive ttlMinutes are required', 400);
  }

  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  const created = await AccessRequests.create({
    requesterId: data.requesterId,
    resource,
    reason,
    ttlMinutes,
    status: 'pending',
    expiresAt,
    actorType: data.role === 'ai-agent' ? 'ai-agent' : 'human',
  });
  await record({
    actorId: data.requesterId,
    actorRole: data.role,
    actorType: data.role === 'ai-agent' ? 'ai-agent' : 'human',
    action: 'access_request.create',
    targetType: 'access_request',
    targetId: String(created.get('id')),
    payload: { resource, ttlMinutes },
  });
  return created;
};

const list = async () => {
  await expireDueRequests();
  return AccessRequests.findAll({ order: [['createdAt', 'DESC']] });
};

export async function hasActiveGrant(requesterId: number, resource: string) {
  const grant = await AccessRequests.findOne({
    where: {
      requesterId,
      resource,
      status: 'approved',
      expiresAt: { [Op.gt]: new Date() },
    },
  });
  return Boolean(grant);
}

const approve = (id: string, approver: { id: string; role: string }, token: string) =>
  decide(id, approver, token, 'approved');

const deny = (id: string, approver: { id: string; role: string }, token: string) =>
  decide(id, approver, token, 'denied');

export default {
  create,
  list,
  approve,
  deny,
};
