'use client';

import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Globe,
  Instagram,
  MessageCircle,
  MessageSquare,
  Search,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';

import type { Channel, Thread, ThreadStatus } from '@/types';

interface ThreadListProps {
  threads: Thread[];
  selectedThreadId: string | null;
  statusFilter: ThreadStatus | 'ALL';
  channelFilter: Channel | 'ALL';
  searchQuery: string;
  isLoading: boolean;
  onSelectThread: (threadId: string) => void;
  onStatusChange: (status: ThreadStatus | 'ALL') => void;
  onChannelChange: (channel: Channel | 'ALL') => void;
  onSearchChange: (search: string) => void;
  onClearFilters: () => void;
}

const STATUS_PILLS: { value: ThreadStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'NEEDS_HUMAN', label: 'Needs Human' },
  { value: 'AI_ACTIVE', label: 'AI Active' },
  { value: 'HUMAN_ACTIVE', label: 'Human Active' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export function StatusBadge({ status }: { status: ThreadStatus }) {
  if (status === 'NEEDS_HUMAN') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-warning)]">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        <span>Needs Human</span>
      </span>
    );
  }
  if (status === 'HUMAN_ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-primary)]">
        <UserCheck className="h-3 w-3" aria-hidden="true" />
        <span>Human Active</span>
      </span>
    );
  }
  if (status === 'RESOLVED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-success)]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-secondary)]/40 bg-[var(--color-secondary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]">
      <Bot className="h-3 w-3" aria-hidden="true" />
      <span>AI Active</span>
    </span>
  );
}

export function ChannelBadge({ channel }: { channel: Channel }) {
  if (channel === 'whatsapp') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-channel-whatsapp)]">
        <MessageCircle className="h-3 w-3" aria-hidden="true" />
        <span>WhatsApp</span>
      </span>
    );
  }
  if (channel === 'instagram') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-channel-instagram)]">
        <Instagram className="h-3 w-3" aria-hidden="true" />
        <span>Instagram</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-channel-web)]">
      <Globe className="h-3 w-3" aria-hidden="true" />
      <span>Web</span>
    </span>
  );
}

export function ThreadList({
  threads,
  selectedThreadId,
  statusFilter,
  channelFilter,
  searchQuery,
  isLoading,
  onSelectThread,
  onStatusChange,
  onChannelChange,
  onSearchChange,
  onClearFilters,
}: ThreadListProps) {
  const hasFilters =
    statusFilter !== 'ALL' || channelFilter !== 'ALL' || searchQuery.trim() !== '';

  return (
    <aside className="flex h-full w-full flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:w-[340px] md:shrink-0">
      <div className="space-y-3 border-b border-[var(--color-border)] p-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search conversations"
              placeholder="Search customer or message..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-8 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] pl-8 pr-2.5 text-xs text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by channel"
            value={channelFilter}
            onChange={(e) => onChannelChange(e.target.value as Channel | 'ALL')}
            className="h-8 rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 text-xs text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
          >
            <option value="ALL">All channels</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="instagram">Instagram</option>
            <option value="web">Web</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.value;
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() => onStatusChange(pill.value)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                    : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2 p-3" aria-label="Loading conversations">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]"
              />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <MessageSquare
              className="h-10 w-10 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
              {hasFilters
                ? 'All caught up! No matching threads.'
                : 'No conversations yet'}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {hasFilters
                ? 'Try clearing your status, channel, or search filters.'
                : 'Send a test message in the simulator to see AI Auto-Pilot in action.'}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-4 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                href="/channels"
                className="mt-4 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)]"
              >
                Test in Chat Simulator
              </Link>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {threads.map((thread) => {
              const isSelected = thread.id === selectedThreadId;
              const isEscalated = thread.status === 'NEEDS_HUMAN';
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => onSelectThread(thread.id)}
                    className={`w-full border-l-2 px-3.5 py-3 text-left transition-colors ${
                      isSelected
                        ? `bg-[var(--color-surface-selected)] ${
                            isEscalated
                              ? 'border-l-[var(--color-warning)]'
                              : 'border-l-[var(--color-primary)]'
                          }`
                        : `border-l-transparent hover:bg-[var(--color-surface-hover)] ${
                            isEscalated ? 'bg-[var(--color-warning)]/5' : ''
                          }`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--color-text)]">
                        {thread.customerName}
                      </span>
                      <ChannelBadge channel={thread.channel} />
                    </div>

                    <p className="mt-1 line-clamp-1 text-xs text-[var(--color-muted)]">
                      {thread.lastMessagePreview ?? 'No messages yet'}
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <StatusBadge status={thread.status} />
                      <span className="font-mono text-[10px] text-[var(--color-muted)]">
                        {new Date(thread.lastMessageAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
