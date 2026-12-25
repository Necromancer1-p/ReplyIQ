'use client';

import { BookOpen, CheckCircle2, LogOut, MessageSquare, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';

export default function InboxPage() {
  const router = useRouter();
  const { user, tenant, isLoading, signOut } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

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
    <div className="min-h-screen bg-[var(--color-bg)]">
      <header className="flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold tracking-tight text-[var(--color-text)]">
            Reply<span className="text-[var(--color-primary)]">IQ</span>
          </span>
          <span className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-muted)]">
            {tenant.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[var(--color-muted)] sm:inline">
            {user.email}
          </span>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => {
              signOut();
              router.replace('/login');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-hover)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <h1 className="text-xl font-semibold text-[var(--color-text)]">
            Welcome to {tenant.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Complete these steps to launch your AI-powered support inbox:
          </p>

          <ol className="mt-6 space-y-3">
            <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-4">
              <BookOpen className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  1. Add your first Knowledge Base entry
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Upload product prices, sizes, shipping rules, and FAQs for Gemini grounding.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-4">
              <Sparkles className="mt-0.5 h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  2. Test the Chat Simulator &amp; Website Widget
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Send a sample WhatsApp, Instagram, or Web query to verify AI Auto-Pilot.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-4">
              <MessageSquare className="mt-0.5 h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  3. Monitor Unified Inbox &amp; Human Takeover
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Use one-click Override / Take Over whenever a customer needs human help.
                </p>
              </div>
            </li>
          </ol>

          <div className="mt-6 flex items-center gap-2 text-xs text-[var(--color-success)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Authenticated workspace active ({tenant.slug})</span>
          </div>
        </section>
      </main>
    </div>
  );
}
