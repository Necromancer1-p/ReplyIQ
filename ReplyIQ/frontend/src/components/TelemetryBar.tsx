'use client';

import {
  AlertTriangle,
  Bot,
  Inbox,
  LogOut,
  Menu,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';

import { ThemeToggle } from '@/components/ThemeToggle';
import type { SocketConnectionStatus } from '@/hooks/useSocket';
import type { Telemetry } from '@/types';

interface TelemetryBarProps {
  workspaceName: string;
  telemetry: Telemetry;
  connectionStatus: SocketConnectionStatus;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
  onRefresh?: () => void;
}

export function TelemetryBar({
  workspaceName,
  telemetry,
  connectionStatus,
  onOpenMobileMenu,
  onSignOut,
  onRefresh,
}: TelemetryBarProps) {
  return (
    <div className="sticky top-0 z-30">
      <header className="flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] md:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="hidden rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-muted)] sm:inline-block">
            {workspaceName}
          </span>

          <div
            aria-label="Live queue telemetry"
            aria-live="polite"
            className="flex items-center gap-2"
          >
            <Link
              href="/inbox"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
            >
              <Inbox className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span className="hidden sm:inline">Open</span>
              <span className="font-mono font-semibold">{telemetry.openCount}</span>
            </Link>

            <Link
              href="/inbox?status=AI_ACTIVE"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
            >
              <Bot className="h-3.5 w-3.5 text-[var(--color-secondary)]" aria-hidden="true" />
              <span className="hidden sm:inline">AI Handling</span>
              <span className="font-mono font-semibold">
                {telemetry.aiHandlingCount}
              </span>
            </Link>

            <Link
              href="/inbox?status=NEEDS_HUMAN"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 px-2.5 py-1 text-xs font-medium text-[var(--color-warning)] hover:bg-[var(--color-warning)]/15"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Needs Human</span>
              <span className="font-mono font-semibold">
                {telemetry.needsHumanCount}
              </span>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-hover)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {connectionStatus === 'reconnecting' && (
        <div
          role="status"
          className="flex items-center justify-between border-b border-[var(--color-warning)]/30 bg-[var(--color-warning)]/10 px-4 py-1.5 text-xs text-[var(--color-warning)]"
        >
          <span>Live updates paused — reconnecting...</span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1 font-medium underline"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
