import { apiRequest } from '@/services/api';
import type { Channel, Message, Thread, ThreadStatus } from '@/types';

export interface ThreadFilters {
  status?: ThreadStatus;
  channel?: Channel;
  search?: string;
}

export interface ThreadDetailResponse {
  thread: Thread;
  messages: Message[];
}

export async function listThreads(
  filters: ThreadFilters = {},
): Promise<Thread[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.channel) params.set('channel', filters.channel);
  if (filters.search?.trim()) params.set('search', filters.search.trim());

  const query = params.toString();
  const data = await apiRequest<{ threads: Thread[] }>(
    `/api/threads${query ? `?${query}` : ''}`,
  );
  return data.threads;
}

export async function getThreadDetail(
  id: string,
): Promise<ThreadDetailResponse> {
  return apiRequest<ThreadDetailResponse>(`/api/threads/${id}`);
}

export async function takeoverThread(
  id: string,
): Promise<{ id: string; status: ThreadStatus }> {
  const data = await apiRequest<{ thread: { id: string; status: ThreadStatus } }>(
    `/api/threads/${id}/takeover`,
    { method: 'POST' },
  );
  return data.thread;
}

export async function resumeAiThread(
  id: string,
): Promise<{ id: string; status: ThreadStatus; escalationReason: null }> {
  const data = await apiRequest<{
    thread: { id: string; status: ThreadStatus; escalationReason: null };
  }>(`/api/threads/${id}/resume-ai`, { method: 'POST' });
  return data.thread;
}

export async function resolveThread(
  id: string,
): Promise<{ id: string; status: ThreadStatus }> {
  const data = await apiRequest<{ thread: { id: string; status: ThreadStatus } }>(
    `/api/threads/${id}/resolve`,
    { method: 'POST' },
  );
  return data.thread;
}

export async function sendThreadMessage(
  id: string,
  body: string,
): Promise<Message> {
  const data = await apiRequest<{ message: Message }>(
    `/api/threads/${id}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({ body }),
    },
  );
  return data.message;
}
