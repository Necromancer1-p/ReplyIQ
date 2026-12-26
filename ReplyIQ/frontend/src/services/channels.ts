import { apiRequest } from '@/services/api';
import type { Channel, ChannelConfig, Message, ThreadStatus } from '@/types';

export interface ChannelsResponse {
  widgetKey: string;
  channels: ChannelConfig[];
}

export interface SimulatePayload {
  channel: 'whatsapp' | 'instagram';
  customerExternalId: string;
  customerName: string;
  body: string;
  externalMessageId?: string;
}

export interface SimulateResponse {
  threadId: string;
  customerMessage: { id: string; body: string };
  aiResult: {
    replied: boolean;
    escalated: boolean;
    confidence: number | null;
    replyBody: string | null;
  };
}

export interface WidgetThreadResponse {
  threadId: string;
  status: ThreadStatus;
  messages: Message[];
}

export interface WidgetMessagePayload {
  customerExternalId: string;
  customerName: string;
  body: string;
  externalMessageId?: string;
}

export interface WidgetMessageResponse {
  threadId: string;
  customerMessage: { id: string; body: string };
  aiReply: { id: string; body: string } | null;
}

export async function getChannels(): Promise<ChannelsResponse> {
  return apiRequest<ChannelsResponse>('/api/channels');
}

export async function toggleChannel(
  channel: Channel,
  isEnabled: boolean,
): Promise<ChannelConfig> {
  const data = await apiRequest<{ channel: ChannelConfig }>(
    `/api/channels/${channel}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isEnabled }),
    },
  );
  return data.channel;
}

export async function simulateInboundMessage(
  payload: SimulatePayload,
): Promise<SimulateResponse> {
  return apiRequest<SimulateResponse>('/api/channels/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getWidgetThread(
  widgetKey: string,
  customerExternalId: string,
): Promise<WidgetThreadResponse> {
  return apiRequest<WidgetThreadResponse>(
    `/api/widget/${encodeURIComponent(widgetKey)}/threads/${encodeURIComponent(customerExternalId)}`,
    { skipAuth: true },
  );
}

export async function sendWidgetMessage(
  widgetKey: string,
  payload: WidgetMessagePayload,
): Promise<WidgetMessageResponse> {
  return apiRequest<WidgetMessageResponse>(
    `/api/widget/${encodeURIComponent(widgetKey)}/messages`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    },
  );
}
