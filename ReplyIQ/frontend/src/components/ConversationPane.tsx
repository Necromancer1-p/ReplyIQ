'use client';

import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Hand,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  User,
} from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { ChannelBadge, StatusBadge } from '@/components/ThreadList';
import type { Message, Thread } from '@/types';

interface ConversationPaneProps {
  thread: Thread | null;
  messages: Message[];
  isLoading: boolean;
  isActionLoading: boolean;
  onBackMobile: () => void;
  onTakeover: () => Promise<void>;
  onResumeAi: () => Promise<void>;
  onResolve: () => Promise<void>;
  onSendMessage: (body: string) => Promise<void>;
}

export function ConversationPane({
  thread,
  messages,
  isLoading,
  isActionLoading,
  onBackMobile,
  onTakeover,
  onResumeAi,
  onResolve,
  onSendMessage,
}: ConversationPaneProps) {
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!thread) {
    return (
      <section className="hidden flex-1 flex-col items-center justify-center bg-[var(--color-bg)] p-8 text-center md:flex">
        <MessageSquare
          className="h-10 w-10 text-[var(--color-muted)]"
          aria-hidden="true"
        />
        <h2 className="mt-3 text-base font-semibold text-[var(--color-text)]">
          Select a conversation
        </h2>
        <p className="mt-1 max-w-sm text-sm text-[var(--color-muted)]">
          Choose a thread from the left queue to inspect AI replies, review
          escalations, or take over manually.
        </p>
      </section>
    );
  }

  const isComposerDisabled =
    thread.status === 'AI_ACTIVE' || thread.status === 'RESOLVED';

  async function submitReply() {
    const trimmed = replyText.trim();
    if (!trimmed || isComposerDisabled || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(trimmed);
      setReplyText('');
    } finally {
      setIsSending(false);
    }
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitReply();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitReply();
    }
  }

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-[var(--color-bg)]">
      {/* Thread Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to thread list"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] md:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[var(--color-text)]">
                {thread.customerName}
              </h2>
              <ChannelBadge channel={thread.channel} />
              <StatusBadge status={thread.status} />
            </div>
            <p className="font-mono text-xs text-[var(--color-muted)]">
              {thread.customerExternalId}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(thread.status === 'AI_ACTIVE' ||
            thread.status === 'NEEDS_HUMAN') && (
            <button
              type="button"
              disabled={isActionLoading}
              onClick={onTakeover}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--color-warning)] px-3 text-xs font-semibold text-[var(--color-warning-contrast)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:opacity-50"
            >
              <Hand className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Override / Take Over</span>
            </button>
          )}

          {(thread.status === 'HUMAN_ACTIVE' ||
            thread.status === 'RESOLVED') && (
            <button
              type="button"
              disabled={isActionLoading}
              onClick={onResumeAi}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume AI</span>
            </button>
          )}

          {thread.status !== 'RESOLVED' && (
            <button
              type="button"
              disabled={isActionLoading}
              onClick={onResolve}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-3 text-xs font-medium text-[var(--color-success)] hover:bg-[var(--color-success)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mark Resolved</span>
            </button>
          )}
        </div>
      </header>

      {/* Escalation Banner */}
      {thread.status === 'NEEDS_HUMAN' && thread.escalationReason && (
        <div
          role="status"
          className="flex items-center gap-2 border-b border-[var(--color-warning)]/30 bg-[var(--color-warning)]/10 px-4 py-2 text-xs text-[var(--color-warning)]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Escalation reason:</strong> {thread.escalationReason}
          </span>
        </div>
      )}

      {/* Message Timeline */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-3" aria-label="Loading messages">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 w-2/3 animate-pulse rounded-lg bg-[var(--color-border)]"
              />
            ))}
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.senderType === 'SYSTEM') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[11px] text-[var(--color-muted)]">
                    {msg.body}
                  </span>
                </div>
              );
            }

            const isCustomer = msg.senderType === 'CUSTOMER';
            const isAi = msg.senderType === 'AI';

            return (
              <div
                key={msg.id}
                className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}
              >
                <article
                  className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-sm shadow-[var(--shadow-sm)] ${
                    isCustomer
                      ? 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]'
                      : isAi
                        ? 'border border-[var(--color-secondary)]/30 bg-[var(--color-secondary)]/10 text-[var(--color-text)]'
                        : 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] opacity-80">
                    {isAi ? (
                      <Bot className="h-3 w-3 text-[var(--color-secondary)]" aria-hidden="true" />
                    ) : (
                      <User className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span className="font-medium">
                      {isCustomer
                        ? thread.customerName
                        : isAi
                          ? 'AI Auto-Pilot'
                          : 'You (Owner)'}
                    </span>
                    {isAi && msg.aiConfidence !== null && (
                      <span className="font-mono text-[10px]">
                        ({Math.round(msg.aiConfidence * 100)}%)
                      </span>
                    )}
                    <span className="ml-auto font-mono text-[10px]">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap leading-relaxed">
                    {msg.body}
                  </p>

                  {msg.deliveryStatus === 'FAILED' && (
                    <p className="mt-1 text-[11px] font-medium text-[var(--color-error)]">
                      Failed to deliver
                    </p>
                  )}
                </article>
              </div>
            );
          })
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3"
      >
        {isComposerDisabled && (
          <p className="mb-2 text-xs text-[var(--color-muted)]">
            {thread.status === 'AI_ACTIVE'
              ? 'Click Override / Take Over to reply manually.'
              : 'Thread is resolved. Click Resume AI to reopen.'}
          </p>
        )}

        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            aria-label="Reply to customer"
            disabled={isComposerDisabled || isSending}
            placeholder={
              isComposerDisabled
                ? 'Manual composer paused...'
                : 'Type your personal reply... (Enter to send)'
            }
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[52px] flex-1 resize-none rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-bg)] disabled:opacity-65"
          />

          <button
            type="submit"
            disabled={isComposerDisabled || isSending || !replyText.trim()}
            aria-label="Send reply"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Send</span>
          </button>
        </div>
      </form>
    </section>
  );
}
