import crypto from 'crypto';
import AuditLogs from '../models/auditLogs.model.js';

const GENESIS = '0'.repeat(64);

export type AuditEvent = {
  actorId: number | null;
  actorRole: string | null;
  actorType: 'human' | 'ai-agent' | 'system';
  action: string;
  targetType: string;
  targetId: string | null;
  payload?: Record<string, unknown>;
};

type ChainBody = {
  seq: number;
  timestamp: string;
  actorId: number | null;
  actorRole: string | null;
  actorType: string;
  action: string;
  targetType: string;
  targetId: string | null;
  payload: unknown;
};

function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = stable((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value ?? null;
}

function eventJson(event: ChainBody) {
  return JSON.stringify({
    seq: event.seq,
    timestamp: event.timestamp,
    actorId: event.actorId,
    actorRole: event.actorRole,
    actorType: event.actorType,
    action: event.action,
    targetType: event.targetType,
    targetId: event.targetId,
    payload: stable(event.payload),
  });
}

function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function bodyFromRow(row: { get: (key: string) => unknown }): ChainBody {
  const rawPayload = row.get('payload');
  const payload =
    typeof rawPayload === 'string' ? JSON.parse(rawPayload) : (rawPayload ?? {});
  return {
    seq: Number(row.get('seq')),
    timestamp: String(row.get('timestamp')),
    actorId: row.get('actorId') == null ? null : Number(row.get('actorId')),
    actorRole: row.get('actorRole') == null ? null : String(row.get('actorRole')),
    actorType: String(row.get('actorType')),
    action: String(row.get('action')),
    targetType: String(row.get('targetType')),
    targetId: row.get('targetId') == null ? null : String(row.get('targetId')),
    payload,
  };
}

let tail: Promise<void> = Promise.resolve();

async function append(input: AuditEvent) {
  const last = await AuditLogs.findOne({ order: [['seq', 'DESC']] });
  const seq = last ? Number(last.get('seq')) + 1 : 1;
  const prevHash = last ? String(last.get('hash')) : GENESIS;
  const body: ChainBody = {
    seq,
    timestamp: new Date().toISOString(),
    actorId: input.actorId,
    actorRole: input.actorRole,
    actorType: input.actorType,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    payload: stable(input.payload ?? {}),
  };
  const hash = sha256(prevHash + eventJson(body));
  return AuditLogs.create({ ...body, prevHash, hash });
}

export function record(input: AuditEvent) {
  const job = tail.then(() => append(input));
  tail = job.then(
    () => undefined,
    () => undefined
  );
  return job;
}

export async function verifyChain() {
  const rows = await AuditLogs.findAll({ order: [['seq', 'ASC']] });
  let prevHash = GENESIS;

  for (const row of rows) {
    const seq = Number(row.get('seq'));
    if (String(row.get('prevHash')) !== prevHash) {
      return { ok: false, seq };
    }
    const hash = sha256(String(row.get('prevHash')) + eventJson(bodyFromRow(row)));
    if (hash !== String(row.get('hash'))) {
      return { ok: false, seq };
    }
    prevHash = hash;
  }

  return { ok: true };
}

export async function list() {
  const rows = await AuditLogs.findAll({ order: [['seq', 'ASC']] });
  return rows.map((row) => row.toJSON());
}
