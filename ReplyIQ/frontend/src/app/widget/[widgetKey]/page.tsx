'use client';

import { Bot, Loader2, Send, User } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';
import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import { getWidgetThread, sendWidgetMessage } from '@/services/channels';
import type { Message } from '@/types';

export default function WebsiteChatWidgetPage() {
  const params = useParams<{ widgetKey: string }>();
  const widgetKey = params.widgetKey;

  const [sessionId, setSessionId] = useState<string>('');
  const [customerName, setCustomerName] = useState('Meera');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!widgetKey) return;
    const storageKey = `replyiq_widget_session_${widgetKey}`;
    let existing = window.localStorage.getItem(storageKey);
    if (!existing) {
      existing = `web-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(storageKey, existing);
    }
    setSessionId(existing);

    getWidgetThread(widgetKey, existing)
      .then((data) => {
        setMessages(data.messages);
      })
      .catch((err) => {
        if (err instanceof ApiRequestError && err.status === 404) {
          return;
        }
        logger.warn('app/widget', 'Failed to load widget thread history', {
          code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        });
      });
  }, [widgetKey]);

  async function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const trimmed = input.trim();
    if (!trimmed || !sessionId || !widgetKey) return;

    setIsSending(true);
    try {
      const res = await sendWidgetMessage(widgetKey, {
        customerExternalId: sessionId,
        customerName: customerName.trim() || 'Visitor',
        body: trimmed,
        externalMessageId: `web-${Date.now()}`,
      });

      const nextMessages: Message[] = [
        {
          id: res.customerMessage.id,
          senderType: 'CUSTOMER',
          body: res.customerMessage.body,
          aiConfidence: null,
          deliveryStatus: 'DELIVERED',
          createdAt: new Date().toISOString(),
        },
      ];

      if (res.aiReply) {
        nextMessages.push({
          id: res.aiReply.id,
          senderType: 'AI',
          body: res.aiReply.body,
          aiConfidence: null,
          deliveryStatus: 'SENT',
          createdAt: new Date().toISOString(),
        });
      }

      setMessages((prev) => [...prev, ...nextMessages]);
      setInput('');
    } catch (err) {
      logger.error('app/widget', 'Failed to send widget message', {
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Could not send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] p-4">
      <section className="flex h-[580px] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]">
        <header className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
          <div>
            <h1 className="text-sm font-semibold text-[var(--color-text)]">
              Reply<span className="text-[var(--color-primary)]">IQ</span>{' '}
              Store Support
            </h1>
            <p className="text-xs text-[var(--color-muted)]">
              Instant AI answers &amp; live human help
            </p>
          </div>
          <ThemeToggle />
        </header>

        <div className="border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2">
          <label
            htmlFor="widget-customer-name"
            className="mr-2 text-xs text-[var(--color-muted)]"
          >
            Your name:
          </label>
          <input
            id="widget-customer-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-7 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-xs text-[var(--color-text)]"
          />
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="py-12 text-center text-xs text-[var(--color-muted)]">
              Ask about product prices, sizes, or delivery times!
            </p>
          ) : (
            messages.map((msg) => {
              const isCustomer = msg.senderType === 'CUSTOMER';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-lg px-3 py-2 text-sm ${
                      isCustomer
                        ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1 text-[10px] opacity-80">
                      {isCustomer ? (
                        <User className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Bot className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{msg.senderType}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{msg.body}</p>
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Replying...</span>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="border-t border-[var(--color-error)] bg-[var(--color-error)]/10 px-4 py-2 text-xs text-[var(--color-error)]"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-[var(--color-border)] p-3"
        >
          <input
            type="text"
            aria-label="Chat message"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-9 flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)] text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
}
