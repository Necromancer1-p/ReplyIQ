import { query } from '../../config/db.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../middleware/errorHandler.js';
import { emitToTenant } from '../../realtime/socket.js';
import { generateAutoPilotReply } from '../ai/ai.service.js';

function formatThread(row) {
  return {
    id: row.id,
    channel: row.channel,
    customerExternalId: row.customer_external_id,
    customerName: row.customer_name,
    status: row.status,
    escalationReason: row.escalation_reason,
    lastMessagePreview: row.last_message_preview,
    lastMessageAt: row.last_message_at,
  };
}

function formatMessage(row) {
  return {
    id: row.id,
    senderType: row.sender_type,
    body: row.body,
    aiConfidence: row.ai_confidence,
    deliveryStatus: row.delivery_status,
    createdAt: row.created_at,
  };
}

export async function getTelemetry(tenantId) {
  const result = await query(
    `SELECT
       COUNT(*) FILTER (WHERE status <> 'RESOLVED')::int AS open_count,
       COUNT(*) FILTER (WHERE status = 'AI_ACTIVE')::int AS ai_handling_count,
       COUNT(*) FILTER (WHERE status = 'NEEDS_HUMAN')::int AS needs_human_count,
       COUNT(*) FILTER (WHERE status = 'HUMAN_ACTIVE')::int AS human_active_count,
       COUNT(*) FILTER (WHERE status = 'RESOLVED')::int AS resolved_count
     FROM threads
     WHERE tenant_id = $1`,
    [tenantId],
  );

  const row = result.rows[0] || {};
  return {
    openCount: row.open_count ?? 0,
    aiHandlingCount: row.ai_handling_count ?? 0,
    needsHumanCount: row.needs_human_count ?? 0,
    humanActiveCount: row.human_active_count ?? 0,
    resolvedCount: row.resolved_count ?? 0,
  };
}

async function emitTelemetry(tenantId) {
  const telemetry = await getTelemetry(tenantId);
  emitToTenant(tenantId, 'telemetry:updated', { telemetry });
}

export async function listThreads(tenantId, { status, channel, search } = {}) {
  const params = [tenantId];
  const conditions = ['tenant_id = $1'];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (channel) {
    params.push(channel);
    conditions.push(`channel = $${params.length}`);
  }
  if (search?.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(customer_name ILIKE $${params.length} OR customer_external_id ILIKE $${params.length} OR last_message_preview ILIKE $${params.length})`,
    );
  }

  const result = await query(
    `SELECT id, channel, customer_external_id, customer_name, status,
            escalation_reason, last_message_preview, last_message_at
     FROM threads
     WHERE ${conditions.join(' AND ')}
     ORDER BY last_message_at DESC`,
    params,
  );

  return result.rows.map(formatThread);
}

export async function getThreadDetail(tenantId, threadId) {
  const threadRes = await query(
    `SELECT id, channel, customer_external_id, customer_name, status,
            escalation_reason, last_message_preview, last_message_at
     FROM threads
     WHERE id = $1 AND tenant_id = $2`,
    [threadId, tenantId],
  );

  if (threadRes.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Thread not found');
  }

  const messagesRes = await query(
    `SELECT id, sender_type, body, ai_confidence, delivery_status, created_at
     FROM messages
     WHERE thread_id = $1 AND tenant_id = $2
     ORDER BY created_at ASC`,
    [threadId, tenantId],
  );

  return {
    thread: formatThread(threadRes.rows[0]),
    messages: messagesRes.rows.map(formatMessage),
  };
}

async function addSystemEvent(tenantId, threadId, body) {
  const res = await query(
    `INSERT INTO messages (tenant_id, thread_id, sender_type, body, delivery_status)
     VALUES ($1, $2, 'SYSTEM', $3, 'SENT')
     RETURNING id, sender_type, body, ai_confidence, delivery_status, created_at`,
    [tenantId, threadId, body],
  );
  const message = formatMessage(res.rows[0]);
  emitToTenant(tenantId, 'message:new', { threadId, message });
  return message;
}

export async function takeoverThread(tenantId, threadId) {
  const result = await query(
    `UPDATE threads
     SET status = 'HUMAN_ACTIVE', updated_at = NOW()
     WHERE id = $1 AND tenant_id = $2
     RETURNING id, channel, customer_external_id, customer_name, status,
               escalation_reason, last_message_preview, last_message_at`,
    [threadId, tenantId],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Thread not found');
  }

  const thread = formatThread(result.rows[0]);
  await addSystemEvent(tenantId, threadId, 'Owner took over conversation');
  emitToTenant(tenantId, 'thread:updated', { thread });
  await emitTelemetry(tenantId);

  logger.info(
    { source: 'inbox/takeover', tenantId, threadId },
    'Thread taken over by owner',
  );

  return { id: thread.id, status: thread.status };
}

export async function resumeAiThread(tenantId, threadId) {
  const result = await query(
    `UPDATE threads
     SET status = 'AI_ACTIVE', escalation_reason = NULL, updated_at = NOW()
     WHERE id = $1 AND tenant_id = $2
     RETURNING id, channel, customer_external_id, customer_name, status,
               escalation_reason, last_message_preview, last_message_at`,
    [threadId, tenantId],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Thread not found');
  }

  const thread = formatThread(result.rows[0]);
  await addSystemEvent(tenantId, threadId, 'Owner resumed AI Auto-Pilot');
  emitToTenant(tenantId, 'thread:updated', { thread });
  await emitTelemetry(tenantId);

  logger.info(
    { source: 'inbox/resumeAi', tenantId, threadId },
    'AI Auto-Pilot resumed for thread',
  );

  return { id: thread.id, status: thread.status, escalationReason: null };
}

export async function resolveThread(tenantId, threadId) {
  const result = await query(
    `UPDATE threads
     SET status = 'RESOLVED', updated_at = NOW()
     WHERE id = $1 AND tenant_id = $2
     RETURNING id, channel, customer_external_id, customer_name, status,
               escalation_reason, last_message_preview, last_message_at`,
    [threadId, tenantId],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Thread not found');
  }

  const thread = formatThread(result.rows[0]);
  await addSystemEvent(tenantId, threadId, 'Conversation marked resolved');
  emitToTenant(tenantId, 'thread:updated', { thread });
  await emitTelemetry(tenantId);

  logger.info(
    { source: 'inbox/resolve', tenantId, threadId },
    'Thread marked resolved',
  );

  return { id: thread.id, status: thread.status };
}

export async function sendHumanReply(tenantId, threadId, body) {
  const threadRes = await query(
    `SELECT id, status FROM threads WHERE id = $1 AND tenant_id = $2`,
    [threadId, tenantId],
  );

  if (threadRes.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Thread not found');
  }

  const currentStatus = threadRes.rows[0].status;
  if (currentStatus === 'RESOLVED') {
    throw new AppError(
      400,
      'THREAD_RESOLVED',
      'Reopen the thread before sending a reply',
    );
  }

  const trimmed = body.trim();
  const msgRes = await query(
    `INSERT INTO messages (tenant_id, thread_id, sender_type, body, delivery_status)
     VALUES ($1, $2, 'HUMAN', $3, 'SENT')
     RETURNING id, sender_type, body, ai_confidence, delivery_status, created_at`,
    [tenantId, threadId, trimmed],
  );
  const message = formatMessage(msgRes.rows[0]);

  const updatedThreadRes = await query(
    `UPDATE threads
     SET status = 'HUMAN_ACTIVE',
         last_message_preview = $1,
         last_message_at = NOW(),
         updated_at = NOW()
     WHERE id = $2 AND tenant_id = $3
     RETURNING id, channel, customer_external_id, customer_name, status,
               escalation_reason, last_message_preview, last_message_at`,
    [trimmed.slice(0, 240), threadId, tenantId],
  );

  const thread = formatThread(updatedThreadRes.rows[0]);
  emitToTenant(tenantId, 'message:new', { threadId, message });
  emitToTenant(tenantId, 'thread:updated', { thread });
  await emitTelemetry(tenantId);

  return message;
}

export async function ingestInboundMessage({
  tenantId,
  channel,
  customerExternalId,
  customerName,
  body,
  externalMessageId,
}) {
  const trimmedBody = body.trim();

  if (externalMessageId) {
    const dupRes = await query(
      `SELECT id, thread_id, sender_type, body, ai_confidence, delivery_status, created_at
       FROM messages
       WHERE tenant_id = $1 AND external_message_id = $2`,
      [tenantId, externalMessageId],
    );
    if (dupRes.rows.length > 0) {
      const existingMsg = dupRes.rows[0];
      return {
        threadId: existingMsg.thread_id,
        customerMessage: { id: existingMsg.id, body: existingMsg.body },
        aiResult: {
          replied: false,
          escalated: false,
          confidence: null,
          replyBody: null,
        },
        aiReply: null,
      };
    }
  }

  const threadRes = await query(
    `INSERT INTO threads (
       tenant_id, channel, customer_external_id, customer_name,
       status, last_message_preview, last_message_at
     )
     VALUES ($1, $2, $3, $4, 'AI_ACTIVE', $5, NOW())
     ON CONFLICT (tenant_id, channel, customer_external_id)
     DO UPDATE SET
       customer_name = EXCLUDED.customer_name,
       status = CASE
         WHEN threads.status = 'RESOLVED' THEN 'AI_ACTIVE'
         ELSE threads.status
       END,
       escalation_reason = CASE
         WHEN threads.status = 'RESOLVED' THEN NULL
         ELSE threads.escalation_reason
       END,
       last_message_preview = EXCLUDED.last_message_preview,
       last_message_at = NOW(),
       updated_at = NOW()
     RETURNING id, channel, customer_external_id, customer_name, status,
               escalation_reason, last_message_preview, last_message_at`,
    [
      tenantId,
      channel,
      customerExternalId.trim(),
      customerName.trim(),
      trimmedBody.slice(0, 240),
    ],
  );

  let thread = formatThread(threadRes.rows[0]);

  const custMsgRes = await query(
    `INSERT INTO messages (
       tenant_id, thread_id, sender_type, body, external_message_id, delivery_status
     )
     VALUES ($1, $2, 'CUSTOMER', $3, $4, 'DELIVERED')
     RETURNING id, sender_type, body, ai_confidence, delivery_status, created_at`,
    [tenantId, thread.id, trimmedBody, externalMessageId || null],
  );
  const customerMessage = formatMessage(custMsgRes.rows[0]);

  emitToTenant(tenantId, 'message:new', {
    threadId: thread.id,
    message: customerMessage,
  });
  emitToTenant(tenantId, 'thread:updated', { thread });
  await emitTelemetry(tenantId);

  let aiResult = {
    replied: false,
    escalated: false,
    confidence: null,
    replyBody: null,
  };
  let aiReply = null;

  if (thread.status === 'AI_ACTIVE') {
    const historyRes = await query(
      `SELECT sender_type AS "senderType", body
       FROM messages
       WHERE thread_id = $1 AND tenant_id = $2
       ORDER BY created_at DESC
       LIMIT 6`,
      [thread.id, tenantId],
    );
    const history = [...historyRes.rows].reverse();

    const aiOutcome = await generateAutoPilotReply({
      tenantId,
      customerMessage: trimmedBody,
      history,
    });

    // Re-check latest thread status before dispatching AI reply to prevent takeover race conditions
    const freshStatusRes = await query(
      'SELECT status FROM threads WHERE id = $1 AND tenant_id = $2',
      [thread.id, tenantId],
    );
    const latestStatus = freshStatusRes.rows[0]?.status;

    if (latestStatus === 'AI_ACTIVE') {
      if (aiOutcome.replied && aiOutcome.replyBody) {
        const aiMsgRes = await query(
          `INSERT INTO messages (
             tenant_id, thread_id, sender_type, body, ai_confidence, delivery_status
           )
           VALUES ($1, $2, 'AI', $3, $4, 'SENT')
           RETURNING id, sender_type, body, ai_confidence, delivery_status, created_at`,
          [tenantId, thread.id, aiOutcome.replyBody, aiOutcome.confidence],
        );
        const savedAiMsg = formatMessage(aiMsgRes.rows[0]);

        const updRes = await query(
          `UPDATE threads
           SET last_message_preview = $1, last_message_at = NOW(), updated_at = NOW()
           WHERE id = $2 AND tenant_id = $3
           RETURNING id, channel, customer_external_id, customer_name, status,
                     escalation_reason, last_message_preview, last_message_at`,
          [aiOutcome.replyBody.slice(0, 240), thread.id, tenantId],
        );
        thread = formatThread(updRes.rows[0]);

        emitToTenant(tenantId, 'message:new', {
          threadId: thread.id,
          message: savedAiMsg,
        });
        emitToTenant(tenantId, 'thread:updated', { thread });

        aiResult = {
          replied: true,
          escalated: false,
          confidence: aiOutcome.confidence,
          replyBody: aiOutcome.replyBody,
        };
        aiReply = { id: savedAiMsg.id, body: savedAiMsg.body };
      } else if (aiOutcome.escalated) {
        const escRes = await query(
          `UPDATE threads
           SET status = 'NEEDS_HUMAN', escalation_reason = $1, updated_at = NOW()
           WHERE id = $2 AND tenant_id = $3
           RETURNING id, channel, customer_external_id, customer_name, status,
                     escalation_reason, last_message_preview, last_message_at`,
          [aiOutcome.escalationReason, thread.id, tenantId],
        );
        thread = formatThread(escRes.rows[0]);

        await addSystemEvent(
          tenantId,
          thread.id,
          `AI escalated: ${aiOutcome.escalationReason}`,
        );
        emitToTenant(tenantId, 'thread:updated', { thread });
        await emitTelemetry(tenantId);

        aiResult = {
          replied: false,
          escalated: true,
          confidence: aiOutcome.confidence,
          replyBody: null,
        };
      }
    }
  }

  return {
    threadId: thread.id,
    customerMessage: { id: customerMessage.id, body: customerMessage.body },
    aiResult,
    aiReply,
  };
}
