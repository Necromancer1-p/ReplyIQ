import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import LoginPage from '@/app/(auth)/login/page';
import SignupPage from '@/app/(auth)/signup/page';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/hooks/useAuth';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
  }),
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <AuthProvider>{ui}</AuthProvider>
    </ThemeProvider>,
  );
}

describe('Auth Pages', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors on empty signup submission', async () => {
    renderWithProviders(<SignupPage />);

    fireEvent.click(
      screen.getByRole('button', { name: /create workspace/i }),
    );

    expect(
      await screen.findByText(/business name must be 2 to 120 characters/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/owner name must be 2 to 120 characters/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument();
    expect(
      screen.getByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument();
  });

  it('displays API error when signup fails with duplicate email', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'EMAIL_EXISTS',
            message: 'An account with this email already exists',
          },
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderWithProviders(<SignupPage />);

    fireEvent.change(screen.getByLabelText(/business name/i), {
      target: { value: "Aarav's Apparel" },
    });
    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: 'Aarav Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/work email/i), {
      target: { value: 'aarav@shop.demo' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'StrongPassword123' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create workspace/i }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with this email already exists',
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('stores JWT and redirects to /inbox on successful login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          token: 'test-jwt-token',
          user: {
            id: 'u1',
            email: 'aarav@shop.demo',
            name: 'Aarav Sharma',
            role: 'OWNER',
          },
          tenant: {
            id: 't1',
            name: "Aarav's Apparel",
            slug: 'aaravs-apparel',
            widgetKey: 'w1',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/work email/i), {
      target: { value: 'aarav@shop.demo' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'StrongPassword123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(window.localStorage.getItem('replyiq_token')).toBe(
        'test-jwt-token',
      );
      expect(mockPush).toHaveBeenCalledWith('/inbox');
    });
  });
});
