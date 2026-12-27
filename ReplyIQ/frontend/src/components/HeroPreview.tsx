'use client';

import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Hand,
  Inbox,
  Instagram,
  MessageCircle,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';

type ScenarioId = 'faq' | 'escalation';

export function HeroPreview() {
  const [scenario, setScenario] = useState<ScenarioId>('faq');
  const [isTakenOver, setIsTakenOver] = useState(false);

  const needsHumanCount = isTakenOver ? 2 : 3;

  function handleSelectScenario(next: ScenarioId) {
    setScenario(next);
    if (next === 'faq') {
      setIsTakenOver(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]">
      {/* Mini Telemetry Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 font-medium text-[var(--color-text)]">
            <Inbox className="h-3 w-3 text-[var(--color-primary)]" aria-hidden="true" />
            <span>Open</span>
            <span className="font-mono font-semibold">12</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 font-medium text-[var(--color-text)]">
            <Bot className="h-3 w-3 text-[var(--color-secondary)]" aria-hidden="true" />
            <span>AI</span>
            <span className="font-mono font-semibold">9</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 px-2.5 py-0.5 font-medium text-[var(--color-warning)]">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            <span>Needs Human</span>
            <span className="font-mono font-semibold">{needsHumanCount}</span>
          </span>
        </div>

        <span className="font-mono text-[11px] text-[var(--color-muted)]">
          Live Preview
        </span>
      </div>

      {/* Interactive Scenario Toggle (Idea 3) */}
      <div
        role="tablist"
        aria-label="Try interactive support scenarios"
        className="grid grid-cols-2 gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] p-3"
      >
        <button
          id="hero-tab-faq"
          type="button"
          role="tab"
          aria-selected={scenario === 'faq'}
          aria-controls="hero-tabpanel"
          onClick={() => handleSelectScenario('faq')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
            scenario === 'faq'
              ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
              : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Routine FAQ</span>
        </button>

        <button
          id="hero-tab-escalation"
          type="button"
          role="tab"
          aria-selected={scenario === 'escalation'}
          aria-controls="hero-tabpanel"
          onClick={() => handleSelectScenario('escalation')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
            scenario === 'escalation'
              ? 'bg-[var(--color-warning)] text-[var(--color-warning-contrast)]'
              : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Order Escalation</span>
        </button>
      </div>

      {/* Preview Thread Body */}
      <div
        id="hero-tabpanel"
        role="tabpanel"
        aria-labelledby={
          scenario === 'faq' ? 'hero-tab-faq' : 'hero-tab-escalation'
        }
        className="space-y-3 p-4"
      >
        {scenario === 'faq' ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--color-text)]">
                  Rohan
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-channel-whatsapp)]">
                  <MessageCircle className="h-3 w-3" aria-hidden="true" />
                  <span>WhatsApp</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-secondary)]/40 bg-[var(--color-secondary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]">
                <Bot className="h-3 w-3" aria-hidden="true" />
                <span>AI Active</span>
              </span>
            </div>

            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]">
                Do you ship to Delhi? What&apos;s the price of the Blue Kurta?
              </div>
            </div>

            <div className="flex justify-end">
              <div className="max-w-[88%] rounded-xl border border-[var(--color-secondary)]/30 bg-[var(--color-secondary)]/10 px-3.5 py-2.5 text-sm text-[var(--color-text)]">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[var(--color-secondary)]">
                  <Bot className="h-3 w-3" aria-hidden="true" />
                  <span className="font-medium">AI Auto-Pilot</span>
                  <span className="font-mono text-[10px]">(95%)</span>
                </div>
                Yes! We deliver to Delhi NCR in 2–3 business days. The Blue
                Cotton Kurta is ₹1,299 (S, M, L, XL).
              </div>
            </div>

            <div className="flex items-center gap-1.5 pt-1 text-xs text-[var(--color-success)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Answered automatically from your Knowledge Base in 1.4s</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--color-text)]">
                  Meera
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-channel-instagram)]">
                  <Instagram className="h-3 w-3" aria-hidden="true" />
                  <span>Instagram</span>
                </span>
                {isTakenOver ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-primary)]">
                    <UserCheck className="h-3 w-3" aria-hidden="true" />
                    <span>Human Active</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-warning)]">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    <span>Needs Human</span>
                  </span>
                )}
              </div>

              {!isTakenOver ? (
                <button
                  type="button"
                  onClick={() => setIsTakenOver(true)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--color-warning)] px-2.5 text-xs font-semibold text-[var(--color-warning-contrast)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <Hand className="h-3 w-3" aria-hidden="true" />
                  <span>Override / Take Over</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsTakenOver(false)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {!isTakenOver && (
              <div className="flex items-center gap-2 rounded-lg border border-[var(--color-warning)]/30 bg-[var(--color-warning)]/10 px-3 py-2 text-xs text-[var(--color-warning)]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  AI paused: Customer requested refund for delayed order #1042
                </span>
              </div>
            )}

            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-text)]">
                My order #1042 is 8 days late, I want a refund!
              </div>
            </div>

            {isTakenOver && (
              <>
                <div className="flex justify-center">
                  <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-0.5 text-[11px] text-[var(--color-muted)]">
                    Owner took over conversation
                  </span>
                </div>
                <div className="flex justify-end">
                  <div className="max-w-[88%] rounded-xl bg-[var(--color-primary)] px-3.5 py-2.5 text-sm text-[var(--color-primary-contrast)]">
                    Hi Meera, I&apos;ve checked #1042 — your package is out for
                    delivery today.
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
