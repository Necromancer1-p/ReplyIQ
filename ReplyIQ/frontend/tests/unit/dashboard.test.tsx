import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Sidebar } from '@/components/Sidebar';
import { TelemetryBar } from '@/components/TelemetryBar';
import { ThemeProvider } from '@/components/ThemeProvider';

vi.mock('next/navigation', () => ({
  usePathname: () => '/inbox',
}));

describe('Dashboard Shell Components', () => {
  it('renders live telemetry counts and reconnecting notice', () => {
    const onOpenMobileMenu = vi.fn();
    const onSignOut = vi.fn();
    const onRefresh = vi.fn();

    render(
      <ThemeProvider>
        <TelemetryBar
          workspaceName="Aarav's Apparel"
          telemetry={{
            openCount: 12,
            aiHandlingCount: 9,
            needsHumanCount: 3,
            humanActiveCount: 0,
            resolvedCount: 24,
          }}
          connectionStatus="reconnecting"
          onOpenMobileMenu={onOpenMobileMenu}
          onSignOut={onSignOut}
          onRefresh={onRefresh}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(
      screen.getByText(/live updates paused — reconnecting/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /refresh/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('highlights active route and closes mobile drawer', () => {
    const onCloseMobile = vi.fn();

    render(<Sidebar isMobileOpen={true} onCloseMobile={onCloseMobile} />);

    const activeLinks = screen.getAllByRole('link', { name: /inbox/i });
    expect(activeLinks[0]).toHaveAttribute('aria-current', 'page');

    fireEvent.click(
      screen.getByRole('button', { name: /close navigation menu/i }),
    );
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
  });
});
