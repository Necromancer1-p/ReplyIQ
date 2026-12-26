'use client';

import { BookOpen, CheckCircle2, MessageSquare, Sparkles } from 'lucide-react';
import Link from 'next/link';

import { useAuth } from '@/hooks/useAuth';

export default function InboxPage() {
  const { tenant } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <h1 className="text-xl font-semibold text-[var(--color-text)]">
          Welcome to {tenant?.name ?? 'your workspace'}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Complete these steps to launch your AI-powered support inbox:
        </p>

        <ol className="mt-6 space-y-3">
          <li>
            <Link
              href="/kb"
              className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-4 transition-colors hover:bg-[var(--color-surface-hover)]"
            >
              <BookOpen className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  1. Add your first Knowledge Base entry
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Upload product prices, sizes, shipping rules, and FAQs for Gemini grounding.
                </p>
              </div>
            </Link>
          </li>
          <li>
            <Link
              href="/channels"
              className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-4 transition-colors hover:bg-[var(--color-surface-hover)]"
            >
              <Sparkles className="mt-0.5 h-5 w-5 text-[var(--color-secondary)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  2. Test the Chat Simulator &amp; Website Widget
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Send a sample WhatsApp, Instagram, or Web query to verify AI Auto-Pilot.
                </p>
              </div>
            </Link>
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

        {tenant && (
          <div className="mt-6 flex items-center gap-2 text-xs text-[var(--color-success)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Authenticated workspace active ({tenant.slug})</span>
          </div>
        )}
      </section>
    </div>
  );
}
