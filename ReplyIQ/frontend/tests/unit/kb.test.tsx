import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import KnowledgeBasePage from '@/app/(dashboard)/kb/page';

describe('KnowledgeBasePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows empty state and creates a new KB entry with validation', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ entries: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            entry: {
              id: 'kb-1',
              title: 'Blue Cotton Kurta',
              category: 'product',
              content: 'Price: ₹1,299. Available in S, M, L.',
              createdAt: '2026-12-26T10:00:00.000Z',
              updatedAt: '2026-12-26T10:00:00.000Z',
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(<KnowledgeBasePage />);

    expect(
      await screen.findByText(/your knowledge base is empty/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add first entry/i }));

    // Trigger client-side validation first
    fireEvent.click(screen.getByRole('button', { name: /save entry/i }));
    expect(
      await screen.findByText(/title must be 2 to 200 characters/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/content must be 5 to 5000 characters/i),
    ).toBeInTheDocument();

    // Fill valid values and submit
    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'Blue Cotton Kurta' },
    });
    fireEvent.change(screen.getByLabelText(/content/i), {
      target: { value: 'Price: ₹1,299. Available in S, M, L.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save entry/i }));

    expect(
      await screen.findByText('Blue Cotton Kurta'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/knowledge base entry saved/i),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('filters entries by search query and deletes an entry', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            entries: [
              {
                id: 'kb-1',
                title: 'Blue Cotton Kurta',
                category: 'product',
                content: 'Price: ₹1,299.',
                createdAt: '2026-12-26T10:00:00.000Z',
                updatedAt: '2026-12-26T10:00:00.000Z',
              },
              {
                id: 'kb-2',
                title: 'Delhi Shipping Policy',
                category: 'shipping',
                content: '3-5 business days.',
                createdAt: '2026-12-26T10:00:00.000Z',
                updatedAt: '2026-12-26T10:00:00.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: 'kb-2' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    render(<KnowledgeBasePage />);

    expect(
      await screen.findByText('Blue Cotton Kurta'),
    ).toBeInTheDocument();
    expect(screen.getByText('Delhi Shipping Policy')).toBeInTheDocument();

    // Search filters down to Delhi Shipping Policy
    fireEvent.change(screen.getByLabelText(/search knowledge base/i), {
      target: { value: 'Delhi' },
    });
    expect(screen.queryByText('Blue Cotton Kurta')).not.toBeInTheDocument();
    expect(screen.getByText('Delhi Shipping Policy')).toBeInTheDocument();

    // Delete with confirmation
    fireEvent.click(
      screen.getByRole('button', { name: /delete delhi shipping policy/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(
        screen.queryByText('Delhi Shipping Policy'),
      ).not.toBeInTheDocument();
    });
  });
});
