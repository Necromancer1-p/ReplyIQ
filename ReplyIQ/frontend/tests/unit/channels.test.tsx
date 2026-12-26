import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ChannelsPage from '@/app/(dashboard)/channels/page';
import WebsiteChatWidgetPage from '@/app/widget/[widgetKey]/page';
import { ThemeProvider } from '@/components/ThemeProvider';

vi.mock('next/navigation', () => ({
  useParams: () => ({ widgetKey: 'widget-123' }),
}));

describe('Channels & Website Chat Widget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads channels, toggles WhatsApp, and simulates an inbound message', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            widgetKey: 'widget-123',
            channels: [
              { channel: 'web', isEnabled: true },
              { channel: 'whatsapp', isEnabled: true },
              { channel: 'instagram', isEnabled: false },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            channel: { channel: 'whatsapp', isEnabled: false },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            threadId: 't-1',
            customerMessage: { id: 'm-1', body: 'Do you ship to Delhi?' },
            aiResult: {
              replied: true,
              escalated: false,
              confidence: 0.95,
              replyBody: 'Yes! We deliver to Delhi NCR in 3-5 business days.',
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(<ChannelsPage />);

    const whatsappSwitch = await screen.findByRole('switch', {
      name: /toggle whatsapp/i,
    });
    expect(whatsappSwitch).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(whatsappSwitch);
    await waitFor(() => {
      expect(whatsappSwitch).toHaveAttribute('aria-checked', 'false');
    });

    fireEvent.click(
      screen.getByRole('button', { name: /preset: routine faq/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /send simulated message/i }),
    );

    expect(
      await screen.findByText(/ai auto-pilot replied/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/we deliver to delhi ncr/i),
    ).toBeInTheDocument();
  });

  it('sends a message in the public Website Chat widget and renders AI reply', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            threadId: 't-web-1',
            customerMessage: { id: 'm-1', body: 'Price of Kurta?' },
            aiReply: { id: 'm-2', body: 'The Blue Cotton Kurta is ₹1,299.' },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <ThemeProvider>
        <WebsiteChatWidgetPage />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(/chat message/i), {
      target: { value: 'Price of Kurta?' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Price of Kurta?')).toBeInTheDocument();
    expect(
      screen.getByText('The Blue Cotton Kurta is ₹1,299.'),
    ).toBeInTheDocument();
  });
});
