'use client';

import {
  BookOpen,
  Inbox,
  MessageSquareCode,
  Settings,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { href: '/inbox', label: 'Inbox', icon: Inbox },
  { href: '/kb', label: 'Knowledge Base', icon: BookOpen },
  { href: '/channels', label: 'Channels & Simulators', icon: MessageSquareCode },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

export function Sidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  const navContent = (
    <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1 p-3">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onCloseMobile}
            title={label}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
              isActive
                ? 'bg-[var(--color-surface-selected)] text-[var(--color-primary)]'
                : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="md:hidden lg:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop & Tablet Rail */}
      <aside className="hidden border-r border-[var(--color-border)] bg-[var(--color-surface)] md:flex md:w-16 md:flex-col lg:w-60">
        <div className="flex h-14 items-center border-b border-[var(--color-border)] px-4">
          <Link
            href="/inbox"
            className="text-lg font-bold tracking-tight text-[var(--color-text)]"
          >
            <span className="md:hidden lg:inline">
              Reply<span className="text-[var(--color-primary)]">IQ</span>
            </span>
            <span className="hidden md:inline lg:hidden text-[var(--color-primary)]">
              RQ
            </span>
          </Link>
        </div>
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-4">
              <Link
                href="/inbox"
                onClick={onCloseMobile}
                className="text-lg font-bold tracking-tight text-[var(--color-text)]"
              >
                Reply<span className="text-[var(--color-primary)]">IQ</span>
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex flex-1 flex-col gap-1 p-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onCloseMobile}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--color-surface-selected)] text-[var(--color-primary)]'
                        : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
