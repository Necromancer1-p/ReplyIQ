'use client';

import { Loader2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import {
  createKbEntry,
  updateKbEntry,
  type KbEntryPayload,
} from '@/services/kb';
import type { KbCategory, KbEntry } from '@/types';

interface KbEntryModalProps {
  isOpen: boolean;
  entry: KbEntry | null;
  onClose: () => void;
  onSaved: (entry: KbEntry, mode: 'create' | 'edit') => void;
}

interface FormErrors {
  title?: string;
  content?: string;
}

const CATEGORIES: { value: KbCategory; label: string }[] = [
  { value: 'product', label: 'Product' },
  { value: 'shipping', label: 'Shipping' },
  { value: 'policy', label: 'Policy' },
  { value: 'faq', label: 'FAQ' },
];

export function KbEntryModal({
  isOpen,
  entry,
  onClose,
  onSaved,
}: KbEntryModalProps) {
  const isEditing = Boolean(entry);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KbCategory>('product');
  const [content, setContent] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(entry?.title ?? '');
    setCategory(entry?.category ?? 'product');
    setContent(entry?.content ?? '');
    setFieldErrors({});
    setFormError(null);
  }, [isOpen, entry]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  function validate(): boolean {
    const errors: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (trimmedTitle.length < 2 || trimmedTitle.length > 200) {
      errors.title = 'Title must be 2 to 200 characters.';
    }
    if (trimmedContent.length < 5 || trimmedContent.length > 5000) {
      errors.content = 'Content must be 5 to 5000 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!validate()) return;

    const payload: KbEntryPayload = {
      title: title.trim(),
      category,
      content: content.trim(),
    };

    setIsSubmitting(true);
    try {
      const saved = entry
        ? await updateKbEntry(entry.id, payload)
        : await createKbEntry(payload);
      onSaved(saved, entry ? 'edit' : 'create');
    } catch (err) {
      logger.error('components/KbEntryModal', 'Failed to save KB entry', {
        mode: entry ? 'edit' : 'create',
        category,
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      setFormError('Failed to save entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kb-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)]">
        <div className="flex items-center justify-between">
          <h2
            id="kb-modal-title"
            className="text-lg font-semibold text-[var(--color-text)]"
          >
            {isEditing ? 'Edit Knowledge Base Entry' : 'Add Knowledge Base Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[var(--color-error)] bg-[var(--color-error)]/10 px-3 py-2 text-sm text-[var(--color-error)]"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="kb-title"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Title
            </label>
            <input
              id="kb-title"
              type="text"
              placeholder="e.g., Blue Cotton Kurta"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="kb-category"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Category
            </label>
            <select
              id="kb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as KbCategory)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="kb-content"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Content
            </label>
            <textarea
              id="kb-content"
              rows={4}
              placeholder="Price: ₹1,299. Available in S, M, L. Free shipping to Delhi in 3–5 days."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              aria-invalid={Boolean(fieldErrors.content)}
              className="min-h-[96px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.content && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.content}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-9 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isSubmitting ? 'Saving...' : 'Save Entry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
