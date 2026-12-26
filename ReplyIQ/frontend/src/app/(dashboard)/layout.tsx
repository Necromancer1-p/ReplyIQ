'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { Sidebar } from '@/components/Sidebar';
import { TelemetryBar } from '@/components/TelemetryBar';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/hooks/useSocket';
import { logger } from '@/lib/logger';
import { getTelemetry } from '@/services/telemetry';
import type { Telemetry } from '@/types';

const DEFAULT_TELEMETRY: Telemetry = {
  openCount: 0,
  aiHandlingCount: 0,
  needsHumanCount: 0,
  humanActiveCount: 0,
  resolvedCount: 0,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, tenant, isLoading, signOut } = useAuth();
  const [telemetry, setTelemetry] = useState<Telemetry>(DEFAULT_TELEMETRY);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const loadTelemetry = useCallback(async () => {
    try {
      const data = await getTelemetry();
      setTelemetry(data);
    } catch (err) {
      logger.warn('app/dashboard-layout', 'Failed to fetch live telemetry', {
        error: err,
      });
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      loadTelemetry();
    }
  }, [user, loadTelemetry]);

  const { connectionStatus } = useSocket({
    enabled: Boolean(user),
    onTelemetryUpdated: ({ telemetry: updated }) => {
      setTelemetry(updated);
    },
  });

  if (isLoading || !user || !tenant) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] p-6">
        <div className="w-full max-w-2xl space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <div className="h-6 w-48 animate-pulse rounded bg-[var(--color-border)]" />
          <div className="h-4 w-72 animate-pulse rounded bg-[var(--color-border)]" />
          <div className="h-24 w-full animate-pulse rounded bg-[var(--color-border)]" />
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-bg)]">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TelemetryBar
          workspaceName={tenant.name}
          telemetry={telemetry}
          connectionStatus={connectionStatus}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onSignOut={() => {
            signOut();
            router.replace('/login');
          }}
          onRefresh={loadTelemetry}
        />

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
