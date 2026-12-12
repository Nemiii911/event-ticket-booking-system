import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/hooks/useAuth';
import { ProtectedRoute } from '../src/routes/ProtectedRoute';
import { AdminRoute } from '../src/routes/AdminRoute';
import { LoginPage } from '../src/modules/auth/LoginPage';
import { RegisterPage } from '../src/modules/auth/RegisterPage';

function renderWithProviders(ui: React.ReactElement, initialEntries = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Frontend Auth & Route Guards (WI-010)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('ProtectedRoute redirects unauthenticated users to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <div>Protected Events</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      ['/events']
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('AdminRoute blocks non-admin users', () => {
    localStorage.setItem(
      'eventpulse_auth',
      JSON.stringify({
        token: 'fake-jwt',
        user: { id: '1', name: 'Alice', email: 'a@b.com', role: 'user' },
      })
    );

    renderWithProviders(
      <Routes>
        <Route path="/" element={<div>Home</div>} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <div>Admin Panel</div>
            </AdminRoute>
          }
        />
      </Routes>,
      ['/admin']
    );

    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
  });

  it('LoginPage validates inputs and logs in via API', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          token: 'jwt-123',
          user: { id: '1', name: 'Alice', email: 'alice@test.com', role: 'user' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Dashboard</div>} />
      </Routes>,
      ['/login']
    );

    await user.type(screen.getByLabelText(/email/i), 'alice@test.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });

  it('RegisterPage validates inputs and registers via API', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          token: 'jwt-456',
          user: { id: '2', name: 'Bob', email: 'bob@test.com', role: 'user' },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<div>Dashboard</div>} />
      </Routes>,
      ['/register']
    );

    await user.type(screen.getByLabelText(/full name/i), 'Bob');
    await user.type(screen.getByLabelText(/email/i), 'bob@test.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });
});
