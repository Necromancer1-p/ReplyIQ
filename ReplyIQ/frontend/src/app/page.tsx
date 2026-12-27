'use client';

import { ArrowRight, Bot, Hand, Radio, Sparkles } from 'lucide-react';
import Link from 'next/link';

import { HeroPreview } from '@/components/HeroPreview';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';

export default function HomePage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Top Navigation */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-[var(--color-text)]"
          >
            Reply<span className="text-[var(--color-primary)]">IQ</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle />
            {!isLoading && user ? (
              <Link
                href="/inbox"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3.5 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <span>Open Inbox</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-9 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] sm:inline-flex"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-9 items-center rounded-lg bg-[var(--color-primary)] px-3.5 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  Create Workspace
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Split Hero Section (Idea 1 + Idea 3 Interactive Preview) */}
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Support Aggregator for MSMEs</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Every Customer Chat.{' '}
              <span className="text-[var(--color-primary)]">
                One Calm Inbox.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--color-muted)]">
              Unify WhatsApp, Instagram DMs, and Website Chat into one
              Operational Intelligence queue. Let Gemini answer routine FAQs
              24/7 from your store catalog—and step in with one click whenever
              human judgment matters.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {!isLoading && user ? (
                <Link
                  href="/inbox"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <span>Go to Unified Inbox</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  >
                    <span>Create Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-10 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <dl className="mt-9 grid grid-cols-1 gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Bot
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold text-[var(--color-text)]">
                    24/7 Grounded AI
                  </dt>
                  <dd className="text-xs text-[var(--color-muted)]">
                    Answers from your KB only
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Hand
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold text-[var(--color-text)]">
                    1-Click Takeover
                  </dt>
                  <dd className="text-xs text-[var(--color-muted)]">
                    Pause AI on sensitive chats
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Radio
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-semibold text-[var(--color-text)]">
                    Live Telemetry
                  </dt>
                  <dd className="text-xs text-[var(--color-muted)]">
                    Spot escalations in 3s
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right Column: Interactive Operational Preview */}
          <div className="lg:col-span-6">
            <HeroPreview />
          </div>
        </div>
      </main>
    </div>
  );
}
