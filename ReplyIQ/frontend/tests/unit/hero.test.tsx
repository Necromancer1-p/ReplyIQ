import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import HomePage from '@/app/page';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/hooks/useAuth';

describe('HomePage Hero Section', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders headline, workspace CTAs, and interactive AI vs. Takeover preview with reset', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </ThemeProvider>,
    );

    expect(
      screen.getByRole('heading', { name: /every customer chat/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /create workspace/i }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: /sign in/i }).length,
    ).toBeGreaterThan(0);

    // Default scenario: Routine FAQ (AI Active)
    const tabpanel = screen.getByRole('tabpanel');
    expect(tabpanel).toHaveTextContent(/do you ship to delhi\?/i);
    expect(screen.getByText(/ai auto-pilot/i)).toBeInTheDocument();

    // Switch to Order Escalation scenario
    fireEvent.click(screen.getByRole('tab', { name: /order escalation/i }));
    expect(
      screen.getByText(/my order #1042 is 8 days late/i),
    ).toBeInTheDocument();

    // Click Override / Take Over inside preview
    fireEvent.click(
      screen.getByRole('button', { name: /override \/ take over/i }),
    );
    expect(screen.getByText(/human active/i)).toBeInTheDocument();
    expect(
      screen.getByText(/owner took over conversation/i),
    ).toBeInTheDocument();

    // Click Reset inside preview
    fireEvent.click(screen.getByRole('button', { name: /reset/i }));
    expect(
      screen.getByRole('button', { name: /override \/ take over/i }),
    ).toBeInTheDocument();
  });

  it('renders Open Inbox CTA when owner session is authenticated', async () => {
    window.localStorage.setItem('replyiq_token', 'valid-jwt');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: {
            id: 'u1',
            email: 'owner@aaravs.demo',
            name: 'Aarav Sharma',
            role: 'OWNER',
          },
          tenant: {
            id: 't1',
            name: "Aarav's Apparel",
            slug: 'aaravs-apparel',
            widgetKey: 'wk-1',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <ThemeProvider>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </ThemeProvider>,
    );

    expect(
      await screen.findByRole('link', { name: /open inbox/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /go to unified inbox/i }),
    ).toBeInTheDocument();
  });
});
