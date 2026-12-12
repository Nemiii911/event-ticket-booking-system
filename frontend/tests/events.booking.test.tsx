import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/hooks/useAuth';
import { EventsDashboardPage } from '../src/modules/events/EventsDashboardPage';

function renderDashboard() {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Alice', email: 'alice@test.com', role: 'user' },
    })
  );
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>
          <EventsDashboardPage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Ticket Booking Flow (WI-012)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('disables Book button for sold-out or past events and enables for available upcoming events', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          events: [
            {
              id: 'e1',
              eventCode: 'SOLD-01',
              name: 'Sold Out Show',
              venue: 'Hall A',
              category: 'concert',
              dateTime: new Date(Date.now() + 86400000).toISOString(),
              ticketPrice: 50,
              seatsAvailable: 0,
            },
            {
              id: 'e2',
              eventCode: 'PAST-01',
              name: 'Started Show',
              venue: 'Hall B',
              category: 'theatre',
              dateTime: new Date(Date.now() - 60000).toISOString(),
              ticketPrice: 30,
              seatsAvailable: 10,
            },
            {
              id: 'e3',
              eventCode: 'OPEN-01',
              name: 'Open Show',
              venue: 'Hall C',
              category: 'sports',
              dateTime: new Date(Date.now() + 86400000).toISOString(),
              ticketPrice: 40,
              seatsAvailable: 5,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Open Show')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^book$/i })).toBeEnabled();
  });

  it('opens booking modal, validates quantity, and submits POST /api/events/:id/book', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            events: [
              {
                id: 'e3',
                eventCode: 'OPEN-01',
                name: 'Open Show',
                venue: 'Hall C',
                category: 'sports',
                dateTime: new Date(Date.now() + 86400000).toISOString(),
                ticketPrice: 40,
                seatsAvailable: 5,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            booking: {
              id: 'b1',
              tickets: 2,
              totalPrice: 80,
              status: 'confirmed',
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            events: [
              {
                id: 'e3',
                eventCode: 'OPEN-01',
                name: 'Open Show',
                venue: 'Hall C',
                category: 'sports',
                dateTime: new Date(Date.now() + 86400000).toISOString(),
                ticketPrice: 40,
                seatsAvailable: 3,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^book$/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /^book$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/Booking confirmed/i)).toBeInTheDocument();
    });

    const bookCall = fetchSpy.mock.calls.find((c) =>
      String(c[0]).includes('/api/events/e3/book')
    );
    expect(bookCall).toBeDefined();
  });
});
