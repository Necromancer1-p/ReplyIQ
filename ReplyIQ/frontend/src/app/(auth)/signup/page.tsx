'use client';

import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { logger } from '@/lib/logger';
import { ApiRequestError } from '@/services/api';
import { signup } from '@/services/auth';

interface FormErrors {
  businessName?: string;
  ownerName?: string;
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const router = useRouter();
  const { setSession } = useAuth();

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const errors: FormErrors = {};
    const trimmedBusiness = businessName.trim();
    const trimmedOwner = ownerName.trim();
    const trimmedEmail = email.trim();

    if (trimmedBusiness.length < 2 || trimmedBusiness.length > 120) {
      errors.businessName = 'Business name must be 2 to 120 characters.';
    }
    if (trimmedOwner.length < 2 || trimmedOwner.length > 120) {
      errors.ownerName = 'Owner name must be 2 to 120 characters.';
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await signup({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setSession(response);
      router.push('/inbox');
    } catch (err) {
      logger.error('app/signup', 'Signup request failed', {
        code: err instanceof ApiRequestError ? err.code : 'UNKNOWN',
        status: err instanceof ApiRequestError ? err.status : undefined,
      });
      if (err instanceof ApiRequestError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to create workspace. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-4 py-12">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-[var(--color-text)]"
        >
          Reply<span className="text-[var(--color-primary)]">IQ</span>
        </Link>
        <ThemeToggle />
      </div>

      <section className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">
          Create your workspace
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Set up your isolated ReplyIQ support dashboard in seconds.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[var(--color-error)] bg-[var(--color-error)]/10 px-3 py-2.5 text-sm text-[var(--color-error)]"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="businessName"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Business name
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              autoComplete="organization"
              placeholder="Aarav's Apparel"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.businessName)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.businessName && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.businessName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ownerName"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Your name
            </label>
            <input
              id="ownerName"
              name="ownerName"
              type="text"
              autoComplete="name"
              placeholder="Aarav Sharma"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.ownerName)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.ownerName && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.ownerName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Work email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="aarav@shop.demo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium text-[var(--color-text)]"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              className="h-[38px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isSubmitting ? 'Creating workspace...' : 'Create workspace'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Already have a workspace?{' '}
          <Link
            href="/login"
            className="font-medium text-[var(--color-primary)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
