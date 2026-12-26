'use client';

import {
  BookOpen,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { KbEntryModal } from '@/components/KbEntryModal';
import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import { deleteKbEntry, listKbEntries } from '@/services/kb';
import type { KbCategory, KbEntry } from '@/types';

const FILTER_OPTIONS: { value: KbCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'product', label: 'Product' },
  { value: 'shipping', label: 'Shipping' },
  { value: 'policy', label: 'Policy' },
  { value: 'faq', label: 'FAQ' },
];

export default function KnowledgeBasePage() {
  const [entries, setEntries] = useState<KbEntry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<KbCategory | 'all'>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KbEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchEntries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const categoryParam =
        selectedCategory === 'all' ? undefined : selectedCategory;
      const data = await listKbEntries(categoryParam);
      setEntries(data);
    } catch (err) {
      logger.error('app/kb', 'Failed to load Knowledge Base entries', {
        category: selectedCategory,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Could not load Knowledge Base entries. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q),
    );
  }, [entries, searchQuery]);

  function handleSaved(saved: KbEntry, mode: 'create' | 'edit') {
    setIsModalOpen(false);
    setEditingEntry(null);
    setEntries((prev) =>
      mode === 'edit'
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...prev],
    );
    showToast(
      mode === 'edit'
        ? 'Knowledge Base entry updated'
        : 'Knowledge Base entry saved',
    );
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteKbEntry(id);
      setEntries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      showToast('Knowledge Base entry deleted');
    } catch (err) {
      logger.error('app/kb', 'Failed to delete KB entry', {
        entryId: id,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setError('Failed to delete entry. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-6">
      {toast && (
        <div
          role="status"
          className="fixed right-4 top-16 z-40 flex items-center gap-2 rounded-lg border border-[var(--color-success)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-success)] shadow-[var(--shadow-md)]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">
            Knowledge Base
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Products, prices, shipping rules, and FAQs used by Gemini Hybrid
            Search.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEntry(null);
            setIsModalOpen(true);
          }}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Entry</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex flex-wrap gap-1.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = selectedCategory === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(option.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                    : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search Knowledge Base"
            placeholder="Search entries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between rounded-lg border border-[var(--color-error)] bg-[var(--color-error)]/10 px-4 py-3 text-sm text-[var(--color-error)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchEntries}
            className="inline-flex items-center gap-1.5 font-medium underline"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="mt-6 space-y-3" aria-label="Loading Knowledge Base">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            />
          ))}
        </div>
      ) : filteredEntries.length === 0 ? (
        <section className="mt-8 flex flex-col items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center shadow-[var(--shadow-sm)]">
          <BookOpen
            className="h-10 w-10 text-[var(--color-muted)]"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-base font-semibold text-[var(--color-text)]">
            {entries.length === 0
              ? 'Your Knowledge Base is empty'
              : 'No matching entries'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-[var(--color-muted)]">
            {entries.length === 0
              ? 'Add your products, pricing, and shipping policies so Gemini can answer customers accurately 24/7.'
              : 'Try a different search keyword or category filter.'}
          </p>
          {entries.length === 0 && (
            <button
              type="button"
              onClick={() => {
                setEditingEntry(null);
                setIsModalOpen(true);
              }}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Entry</span>
            </button>
          )}
        </section>
      ) : (
        <div className="mt-6 space-y-3">
          {filteredEntries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--color-text)]">
                      {entry.title}
                    </h2>
                    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--color-secondary)]">
                      {entry.category}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-muted)]">
                    {entry.content}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit ${entry.title}`}
                    onClick={() => {
                      setEditingEntry(entry);
                      setIsModalOpen(true);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {confirmDeleteId === entry.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={deletingId === entry.id}
                        onClick={() => handleDelete(entry.id)}
                        className="inline-flex h-8 items-center rounded-lg bg-[var(--color-error)] px-2.5 text-xs font-medium text-white disabled:opacity-50"
                      >
                        {deletingId === entry.id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex h-8 items-center rounded-lg border border-[var(--color-border)] px-2 text-xs text-[var(--color-muted)]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${entry.title}`}
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-error)] hover:text-[var(--color-error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <KbEntryModal
        isOpen={isModalOpen}
        entry={editingEntry}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEntry(null);
        }}
        onSaved={handleSaved}
      />
    </div>
  );
}
