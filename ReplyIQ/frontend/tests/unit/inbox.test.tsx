import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import InboxPage from '@/app/(dashboard)/inbox/page';
import { AuthProvider } from '@/hooks/useAuth';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('Unified Inbox & Human Takeover', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('disables composer on AI_ACTIVE thread, allows Override / Take Over, and sends manual reply', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            threads: [
              {
                id: 'th-1',
                channel: 'whatsapp',
                customerExternalId: '+919876543210',
                customerName: 'Rohan',
                status: 'AI_ACTIVE',
                escalationReason: null,
                lastMessagePreview: 'Do you ship to Delhi?',
                lastMessageAt: '2026-12-26T10:00:00.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            thread: {
              id: 'th-1',
              channel: 'whatsapp',
              customerExternalId: '+919876543210',
              customerName: 'Rohan',
              status: 'AI_ACTIVE',
              escalationReason: null,
              lastMessagePreview: 'Do you ship to Delhi?',
              lastMessageAt: '2026-12-26T10:00:00.000Z',
            },
            messages: [
              {
                id: 'm-1',
                senderType: 'CUSTOMER',
                body: 'Do you ship to Delhi?',
                aiConfidence: null,
                deliveryStatus: 'DELIVERED',
                createdAt: '2026-12-26T10:00:00.000Z',
              },
              {
                id: 'm-2',
                senderType: 'AI',
                body: 'Yes, we deliver to Delhi in 3–5 business days.',
                aiConfidence: 0.95,
                deliveryStatus: 'SENT',
                createdAt: '2026-12-26T10:00:02.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            thread: { id: 'th-1', status: 'HUMAN_ACTIVE' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            thread: {
              id: 'th-1',
              channel: 'whatsapp',
              customerExternalId: '+919876543210',
              customerName: 'Rohan',
              status: 'HUMAN_ACTIVE',
              escalationReason: null,
              lastMessagePreview: 'Do you ship to Delhi?',
              lastMessageAt: '2026-12-26T10:00:00.000Z',
            },
            messages: [
              {
                id: 'm-1',
                senderType: 'CUSTOMER',
                body: 'Do you ship to Delhi?',
                aiConfidence: null,
                deliveryStatus: 'DELIVERED',
                createdAt: '2026-12-26T10:00:00.000Z',
              },
              {
                id: 'm-sys',
                senderType: 'SYSTEM',
                body: 'Owner took over conversation',
                aiConfidence: null,
                deliveryStatus: 'SENT',
                createdAt: '2026-12-26T10:01:00.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            message: {
              id: 'm-3',
              senderType: 'HUMAN',
              body: 'I can dispatch it express today!',
              aiConfidence: null,
              deliveryStatus: 'SENT',
              createdAt: '2026-12-26T10:02:00.000Z',
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <AuthProvider>
        <InboxPage />
      </AuthProvider>,
    );

    const threadButton = await screen.findByText('Rohan');
    fireEvent.click(threadButton);

    expect(
      await screen.findByText(/click override \/ take over to reply manually/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/reply to customer/i)).toBeDisabled();

    fireEvent.click(
      screen.getByRole('button', { name: /override \/ take over/i }),
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/reply to customer/i)).not.toBeDisabled();
    });

    fireEvent.change(screen.getByLabelText(/reply to customer/i), {
      target: { value: 'I can dispatch it express today!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send reply/i }));

    expect(
      await screen.findByText('I can dispatch it express today!'),
    ).toBeInTheDocument();
  });

  it('shows empty filter state and clears filters', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ threads: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ threads: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(
      <AuthProvider>
        <InboxPage />
      </AuthProvider>,
    );

    expect(await screen.findByText(/no conversations yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /needs human/i }));

    expect(
      await screen.findByText(/all caught up! no matching threads/i),
    ).toBeInTheDocument();
  });
});
