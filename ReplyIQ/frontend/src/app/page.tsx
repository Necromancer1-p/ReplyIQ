'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/hooks/useAuth';

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    router.replace(user ? '/inbox' : '/login');
  }, [isLoading, user, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-6">
      <div className="w-full max-w-sm space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="h-6 w-28 animate-pulse rounded bg-[var(--color-border)]" />
        <div className="h-4 w-48 animate-pulse rounded bg-[var(--color-border)]" />
      </div>
    </main>
  );
}
