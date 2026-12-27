import { query } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { ingestInboundMessage } from '../inbox/inbox.service.js';

export async function getChannels(tenantId) {
  const tenantRes = await query(
    'SELECT widget_key FROM tenants WHERE id = $1',
    [tenantId],
  );
  if (tenantRes.rows.length === 0) {
    throw new AppError(404, 'TENANT_NOT_FOUND', 'Workspace not found');
  }

  const channelsRes = await query(
    `SELECT channel, is_enabled
     FROM channel_configs
     WHERE tenant_id = $1
     ORDER BY channel ASC`,
    [tenantId],
  );

  return {
    widgetKey: tenantRes.rows[0].widget_key,
    channels: channelsRes.rows.map((row) => ({
      channel: row.channel,
      isEnabled: row.is_enabled,
    })),
  };
}

export async function toggleChannel(tenantId, channel, isEnabled) {
  const res = await query(
    `UPDATE channel_configs
     SET is_enabled = $1, updated_at = NOW()
     WHERE tenant_id = $2 AND channel = $3
     RETURNING channel, is_enabled`,
    [isEnabled, tenantId, channel],
  );

  if (res.rows.length === 0) {
    throw new AppError(404, 'CHANNEL_NOT_FOUND', 'Channel configuration not found');
  }

  return {
    channel: res.rows[0].channel,
    isEnabled: res.rows[0].is_enabled,
  };
}

async function ensureChannelEnabled(tenantId, channel) {
  const res = await query(
    'SELECT is_enabled FROM channel_configs WHERE tenant_id = $1 AND channel = $2',
    [tenantId, channel],
  );
  if (res.rows.length > 0 && res.rows[0].is_enabled === false) {
    throw new AppError(
      403,
      'CHANNEL_DISABLED',
      `${channel} channel is currently disabled`,
    );
  }
}

export async function simulateInbound(tenantId, payload) {
  await ensureChannelEnabled(tenantId, payload.channel);

  const result = await ingestInboundMessage({
    tenantId,
    channel: payload.channel,
    customerExternalId: payload.customerExternalId,
    customerName: payload.customerName,
    body: payload.body,
    externalMessageId: payload.externalMessageId,
  });

  return {
    threadId: result.threadId,
    customerMessage: result.customerMessage,
    aiResult: result.aiResult,
  };
}

async function resolveTenantByWidgetKey(widgetKey) {
  const res = await query('SELECT id FROM tenants WHERE widget_key = $1', [
    widgetKey,
  ]);
  if (res.rows.length === 0) {
    throw new AppError(404, 'WIDGET_NOT_FOUND', 'Invalid widget key');
  }
  return res.rows[0].id;
}

export async function postWidgetMessage(widgetKey, payload) {
  const tenantId = await resolveTenantByWidgetKey(widgetKey);
  await ensureChannelEnabled(tenantId, 'web');

  const result = await ingestInboundMessage({
    tenantId,
    channel: 'web',
    customerExternalId: payload.customerExternalId,
    customerName: payload.customerName,
    body: payload.body,
    externalMessageId: payload.externalMessageId,
  });

  return {
    threadId: result.threadId,
    customerMessage: result.customerMessage,
    aiReply: result.aiReply,
  };
}

export async function getWidgetThread(widgetKey, customerExternalId) {
  const tenantId = await resolveTenantByWidgetKey(widgetKey);

  const threadRes = await query(
    `SELECT id, status
     FROM threads
     WHERE tenant_id = $1 AND channel = 'web' AND customer_external_id = $2`,
    [tenantId, customerExternalId],
  );

  if (threadRes.rows.length === 0) {
    throw new AppError(404, 'THREAD_NOT_FOUND', 'Conversation not found');
  }

  const thread = threadRes.rows[0];
  const messagesRes = await query(
    `SELECT id, sender_type, body, ai_confidence, delivery_status, created_at
     FROM messages
     WHERE thread_id = $1 AND tenant_id = $2 AND sender_type <> 'SYSTEM'
     ORDER BY created_at ASC`,
    [thread.id, tenantId],
  );

  return {
    threadId: thread.id,
    status: thread.status,
    messages: messagesRes.rows.map((row) => ({
      id: row.id,
      senderType: row.sender_type,
      body: row.body,
      aiConfidence: row.ai_confidence,
      deliveryStatus: row.delivery_status,
      createdAt: row.created_at,
    })),
  };
}
