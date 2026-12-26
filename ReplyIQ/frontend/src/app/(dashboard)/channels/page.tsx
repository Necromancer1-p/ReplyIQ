'use client';

import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Instagram,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { ChannelSimulator } from '@/components/ChannelSimulator';
import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import { getChannels, toggleChannel } from '@/services/channels';
import type { Channel, ChannelConfig } from '@/types';

const CHANNEL_META: Record<
  Channel,
  { label: string; description: string; colorVar: string }
> = {
  web: {
    label: 'Website Chat Widget',
    description: 'Live embeddable customer chat widget for your storefront.',
    colorVar: 'var(--color-channel-web)',
  },
  whatsapp: {
    label: 'WhatsApp (Simulator)',
    description: 'Simulated WhatsApp Business webhook adapter for MVP testing.',
    colorVar: 'var(--color-channel-whatsapp)',
  },
  instagram: {
    label: 'Instagram DMs (Simulator)',
    description: 'Simulated Instagram Messaging webhook adapter for MVP testing.',
    colorVar: 'var(--color-channel-instagram)',
  },
};

function ChannelIcon({ channel }: { channel: Channel }) {
  const color = CHANNEL_META[channel].colorVar;
  if (channel === 'whatsapp') {
    return <MessageCircle className="h-5 w-5" style={{ color }} aria-hidden="true" />;
  }
  if (channel === 'instagram') {
    return <Instagram className="h-5 w-5" style={{ color }} aria-hidden="true" />;
  }
  return <Globe className="h-5 w-5" style={{ color }} aria-hidden="true" />;
}

export default function ChannelsPage() {
  const [widgetKey, setWidgetKey] = useState<string>('');
  const [channels, setChannels] = useState<ChannelConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toggling, setToggling] = useState<Channel | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchChannels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getChannels();
      setWidgetKey(data.widgetKey);
      setChannels(data.channels);
    } catch (err) {
      logger.error('app/channels', 'Failed to load channel configs', {
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Could not load channels. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  async function handleToggle(channel: Channel, current: boolean) {
    setToggling(channel);
    try {
      const updated = await toggleChannel(channel, !current);
      setChannels((prev) =>
        prev.map((item) => (item.channel === channel ? updated : item)),
      );
      setToast(
        `${CHANNEL_META[channel].label} ${updated.isEnabled ? 'enabled' : 'disabled'}`,
      );
    } catch (err) {
      logger.error('app/channels', 'Failed to toggle channel', {
        channel,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Failed to update channel status. Please try again.');
    } finally {
      setToggling(null);
    }
  }

  async function handleCopyWidgetSnippet() {
    const snippet = `<iframe src="${window.location.origin}/widget/${widgetKey}" width="380" height="560" title="ReplyIQ Chat"></iframe>`;
    try {
      await navigator.clipboard.writeText(snippet);
      setToast('Widget embed snippet copied');
    } catch {
      setError('Could not copy to clipboard.');
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 lg:px-6">
      {toast && (
        <div
          role="status"
          className="fixed right-4 top-16 z-40 flex items-center gap-2 rounded-lg border border-[var(--color-success)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-success)] shadow-[var(--shadow-md)]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">
          Channels &amp; Simulators
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Manage your Website Chat widget and WhatsApp / Instagram simulators.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-[var(--color-error)] bg-[var(--color-error)]/10 px-4 py-3 text-sm text-[var(--color-error)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchChannels}
            className="inline-flex items-center gap-1.5 font-medium underline"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {channels.map(({ channel, isEnabled }) => {
            const meta = CHANNEL_META[channel];
            return (
              <article
                key={channel}
                className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ChannelIcon channel={channel} />
                      <h2 className="text-sm font-semibold text-[var(--color-text)]">
                        {meta.label}
                      </h2>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      aria-label={`Toggle ${meta.label}`}
                      disabled={toggling === channel}
                      onClick={() => handleToggle(channel, isEnabled)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
                        isEnabled
                          ? 'bg-[var(--color-primary)]'
                          : 'bg-[var(--color-border)]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          isEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                    {meta.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span
                    className={
                      isEnabled
                        ? 'font-medium text-[var(--color-success)]'
                        : 'text-[var(--color-muted)]'
                    }
                  >
                    {isEnabled ? 'Active' : 'Disabled'}
                  </span>

                  {channel === 'web' && widgetKey && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyWidgetSnippet}
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-primary)] hover:underline"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy Embed</span>
                      </button>
                      <Link
                        href={`/widget/${widgetKey}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-primary)] hover:underline"
                      >
                        <span>Preview</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ChannelSimulator />
    </div>
  );
}
