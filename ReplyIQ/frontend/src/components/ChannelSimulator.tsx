'use client';

import { AlertTriangle, Bot, Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import {
  simulateInboundMessage,
  type SimulateResponse,
} from '@/services/channels';

export function ChannelSimulator() {
  const [channel, setChannel] = useState<'whatsapp' | 'instagram'>('whatsapp');
  const [customerName, setCustomerName] = useState('Rohan');
  const [customerExternalId, setCustomerExternalId] = useState('+919876543210');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<SimulateResponse | null>(null);

  function applyPreset(
    presetChannel: 'whatsapp' | 'instagram',
    name: string,
    externalId: string,
    text: string,
  ) {
    setChannel(presetChannel);
    setCustomerName(name);
    setCustomerExternalId(externalId);
    setBody(text);
    setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !customerExternalId.trim() || !body.trim()) {
      setError('Customer name, identifier, and message are required.');
      return;
    }

    setIsSending(true);
    try {
      const response = await simulateInboundMessage({
        channel,
        customerName: customerName.trim(),
        customerExternalId: customerExternalId.trim(),
        body: body.trim(),
        externalMessageId: `sim-${Date.now()}`,
      });
      setResult(response);
      setBody('');
    } catch (err) {
      logger.error('components/ChannelSimulator', 'Simulation failed', {
        channel,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError(
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to simulate inbound message.',
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">
            Inbound Message Simulator
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-muted)]">
            Simulate WhatsApp or Instagram DMs to test Gemini grounding and
            human escalation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              applyPreset(
                'whatsapp',
                'Rohan',
                '+919876543210',
                'Do you ship to Delhi? What is the price of Blue Cotton Kurta?',
              )
            }
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
          >
            Preset: Routine FAQ
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset(
                'instagram',
                'Meera',
                '@meera_shopper',
                'My order #1042 is 8 days late, I want a refund!',
              )
            }
            className="rounded-lg border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 px-3 py-1.5 text-xs font-medium text-[var(--color-warning)] hover:bg-[var(--color-warning)]/15"
          >
            Preset: Escalation
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[var(--color-error)] bg-[var(--color-error)]/10 px-3 py-2 text-sm text-[var(--color-error)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sim-channel"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Channel
            </label>
            <select
              id="sim-channel"
              value={channel}
              onChange={(e) =>
                setChannel(e.target.value as 'whatsapp' | 'instagram')
              }
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            >
              <option value="whatsapp">WhatsApp (Simulator)</option>
              <option value="instagram">Instagram DM (Simulator)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-customer-name"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Customer name
            </label>
            <input
              id="sim-customer-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>

          <div>
            <label
              htmlFor="sim-customer-id"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Phone / Handle
            </label>
            <input
              id="sim-customer-id"
              type="text"
              value={customerExternalId}
              onChange={(e) => setCustomerExternalId(e.target.value)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sim-message"
            className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
          >
            Customer message
          </label>
          <textarea
            id="sim-message"
            rows={3}
            placeholder="Type a simulated customer inquiry..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-[84px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
        </div>

        <button
          type="submit"
          disabled={isSending}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSending ? 'Simulating...' : 'Send Simulated Message'}</span>
        </button>
      </form>

      {result && (
        <div
          aria-live="polite"
          className="mt-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm"
        >
          <div className="flex items-center gap-2 font-medium text-[var(--color-text)]">
            {result.aiResult.escalated ? (
              <>
                <AlertTriangle
                  className="h-4 w-4 text-[var(--color-warning)]"
                  aria-hidden="true"
                />
                <span className="text-[var(--color-warning)]">
                  Escalated to Needs Human
                </span>
              </>
            ) : (
              <>
                <Bot
                  className="h-4 w-4 text-[var(--color-secondary)]"
                  aria-hidden="true"
                />
                <span>AI Auto-Pilot Replied</span>
              </>
            )}
            {result.aiResult.confidence !== null && (
              <span className="ml-auto font-mono text-xs text-[var(--color-muted)]">
                confidence: {result.aiResult.confidence.toFixed(2)}
              </span>
            )}
          </div>
          {result.aiResult.replyBody && (
            <p className="mt-2 text-[var(--color-text)]">
              {result.aiResult.replyBody}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
