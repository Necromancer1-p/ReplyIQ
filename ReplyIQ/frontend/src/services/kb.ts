import { apiRequest } from '@/services/api';
import type { KbCategory, KbEntry } from '@/types';

export interface KbEntryPayload {
  title: string;
  category: KbCategory;
  content: string;
}

export async function listKbEntries(category?: KbCategory): Promise<KbEntry[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  const data = await apiRequest<{ entries: KbEntry[] }>(
    `/api/kb-entries${query}`,
  );
  return data.entries;
}

export async function createKbEntry(payload: KbEntryPayload): Promise<KbEntry> {
  const data = await apiRequest<{ entry: KbEntry }>('/api/kb-entries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.entry;
}

export async function updateKbEntry(
  id: string,
  payload: Partial<KbEntryPayload>,
): Promise<KbEntry> {
  const data = await apiRequest<{ entry: KbEntry }>(`/api/kb-entries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.entry;
}

export async function deleteKbEntry(id: string): Promise<void> {
  await apiRequest<{ deleted: boolean; id: string }>(`/api/kb-entries/${id}`, {
    method: 'DELETE',
  });
}
