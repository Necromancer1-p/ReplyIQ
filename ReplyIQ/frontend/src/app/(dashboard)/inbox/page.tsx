'use client';

import { RefreshCw } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';

import { ConversationPane } from '@/components/ConversationPane';
import { ThreadList } from '@/components/ThreadList';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/hooks/useSocket';
import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import {
  getThreadDetail,
  listThreads,
  resolveThread,
  resumeAiThread,
  sendThreadMessage,
  takeoverThread,
} from '@/services/inbox';
import type { Channel, Message, Thread, ThreadStatus } from '@/types';

function InboxContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialStatus =
    (searchParams.get('status') as ThreadStatus | null) ?? 'ALL';

  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const [statusFilter, setStatusFilter] = useState<ThreadStatus | 'ALL'>(
    initialStatus,
  );
  const [channelFilter, setChannelFilter] = useState<Channel | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramStatus = searchParams.get('status') as ThreadStatus | null;
    if (paramStatus) {
      setStatusFilter(paramStatus);
    }
  }, [searchParams]);

  const fetchThreads = useCallback(async () => {
    setIsLoadingList(true);
    setError(null);
    try {
      const data = await listThreads({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        channel: channelFilter === 'ALL' ? undefined : channelFilter,
        search: searchQuery,
      });
      setThreads(data);
    } catch (err) {
      logger.error('app/inbox', 'Failed to load inbox threads', {
        statusFilter,
        channelFilter,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Could not load conversations. Please try again.');
    } finally {
      setIsLoadingList(false);
    }
  }, [statusFilter, channelFilter, searchQuery]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  const fetchThreadMessages = useCallback(async (threadId: string) => {
    setIsLoadingMessages(true);
    try {
      const detail = await getThreadDetail(threadId);
      setMessages(detail.messages);
    } catch (err) {
      logger.error('app/inbox', 'Failed to load thread messages', {
        threadId,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Could not load conversation history.');
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (selectedThreadId) {
      fetchThreadMessages(selectedThreadId);
    } else {
      setMessages([]);
    }
  }, [selectedThreadId, fetchThreadMessages]);

  useSocket({
    enabled: Boolean(user),
    onThreadUpdated: ({ thread }) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesStatus =
        statusFilter === 'ALL' || thread.status === statusFilter;
      const matchesChannel =
        channelFilter === 'ALL' || thread.channel === channelFilter;
      const matchesSearch =
        !q ||
        thread.customerName.toLowerCase().includes(q) ||
        thread.customerExternalId.toLowerCase().includes(q) ||
        (thread.lastMessagePreview?.toLowerCase().includes(q) ?? false);

      const shouldInclude = matchesStatus && matchesChannel && matchesSearch;

      setThreads((prev) => {
        const filtered = prev.filter((t) => t.id !== thread.id);
        if (!shouldInclude) return filtered;
        return [thread, ...filtered].sort(
          (a, b) =>
            new Date(b.lastMessageAt).getTime() -
            new Date(a.lastMessageAt).getTime(),
        );
      });
    },
    onMessageNew: ({ threadId, message }) => {
      if (threadId === selectedThreadId) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message],
        );
      }
    },
  });

  const selectedThread =
    threads.find((t) => t.id === selectedThreadId) ?? null;

  async function handleTakeover() {
    if (!selectedThread) return;
    setIsActionLoading(true);
    try {
      const updated = await takeoverThread(selectedThread.id);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === updated.id ? { ...t, status: updated.status } : t,
        ),
      );
      await fetchThreadMessages(selectedThread.id);
    } catch (err) {
      logger.error('app/inbox', 'Takeover failed', {
        threadId: selectedThread.id,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
      });
      setError('Failed to take over conversation.');
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleResumeAi() {
    if (!selectedThread) return;
    setIsActionLoading(true);
    try {
      const updated = await resumeAiThread(selectedThread.id);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === updated.id
            ? { ...t, status: updated.status, escalationReason: null }
            : t,
        ),
      );
      await fetchThreadMessages(selectedThread.id);
    } catch (err) {
      logger.error('app/inbox', 'Resume AI failed', {
        threadId: selectedThread.id,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
      });
      setError('Failed to resume AI for conversation.');
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleResolve() {
    if (!selectedThread) return;
    setIsActionLoading(true);
    try {
      const updated = await resolveThread(selectedThread.id);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === updated.id ? { ...t, status: updated.status } : t,
        ),
      );
      await fetchThreadMessages(selectedThread.id);
    } catch (err) {
      logger.error('app/inbox', 'Resolve thread failed', {
        threadId: selectedThread.id,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
      });
      setError('Failed to mark conversation resolved.');
    } finally {
      setIsActionLoading(false);
    }
  }

  async function handleSendMessage(body: string) {
    if (!selectedThread) return;
    try {
      const sent = await sendThreadMessage(selectedThread.id, body);
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent],
      );
      setThreads((prev) =>
        prev.map((t) =>
          t.id === selectedThread.id
            ? {
                ...t,
                status: 'HUMAN_ACTIVE',
                lastMessagePreview: sent.body,
                lastMessageAt: sent.createdAt,
              }
            : t,
        ),
      );
    } catch (err) {
      logger.error('app/inbox', 'Send manual reply failed', {
        threadId: selectedThread.id,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
      });
      setError('Failed to send reply. Please try again.');
      throw err;
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between border-b border-[var(--color-error)] bg-[var(--color-error)]/10 px-4 py-2 text-xs text-[var(--color-error)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchThreads}
            className="inline-flex items-center gap-1 font-medium underline"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <div
          className={`${selectedThreadId ? 'hidden md:flex' : 'flex'} h-full w-full md:w-auto`}
        >
          <ThreadList
            threads={threads}
            selectedThreadId={selectedThreadId}
            statusFilter={statusFilter}
            channelFilter={channelFilter}
            searchQuery={searchQuery}
            isLoading={isLoadingList}
            onSelectThread={(id) => setSelectedThreadId(id)}
            onStatusChange={setStatusFilter}
            onChannelChange={setChannelFilter}
            onSearchChange={setSearchQuery}
            onClearFilters={() => {
              setStatusFilter('ALL');
              setChannelFilter('ALL');
              setSearchQuery('');
            }}
          />
        </div>

        <div
          className={`${selectedThreadId ? 'flex' : 'hidden md:flex'} h-full min-w-0 flex-1`}
        >
          <ConversationPane
            thread={selectedThread}
            messages={messages}
            isLoading={isLoadingMessages}
            isActionLoading={isActionLoading}
            onBackMobile={() => setSelectedThreadId(null)}
            onTakeover={handleTakeover}
            onResumeAi={handleResumeAi}
            onResolve={handleResolve}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
}

export default function InboxPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-[var(--color-muted)]">
          Loading inbox...
        </div>
      }
    >
      <InboxContent />
    </Suspense>
  );
}
