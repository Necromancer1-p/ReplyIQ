'use client';

import { useAuth } from '@/hooks/useAuth';

export default function SettingsPage() {
  const { user, tenant } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <h1 className="text-xl font-semibold text-[var(--color-text)]">
          Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Isolated single-owner configuration for {tenant?.name}.
        </p>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between border-b border-[var(--color-border)] pb-2">
            <dt className="text-[var(--color-muted)]">Workspace</dt>
            <dd className="font-medium text-[var(--color-text)]">{tenant?.name}</dd>
          </div>
          <div className="flex justify-between border-b border-[var(--color-border)] pb-2">
            <dt className="text-[var(--color-muted)]">Owner Email</dt>
            <dd className="font-medium text-[var(--color-text)]">{user?.email}</dd>
          </div>
          <div className="flex justify-between pb-1">
            <dt className="text-[var(--color-muted)]">Widget Key</dt>
            <dd className="font-mono text-xs text-[var(--color-text)]">
              {tenant?.widgetKey}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
