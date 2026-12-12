import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/hooks/useAuth';
import { MyBookingsPage } from '../src/modules/bookings/MyBookingsPage';

function renderMyBookings() {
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
          <MyBookingsPage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('MyBookingsPage (WI-013)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('lists bookings and shows Cancel button only on confirmed upcoming bookings', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          bookings: [
            {
              id: 'b1',
              user: 'u1',
              tickets: 2,
              unitPrice: 50,
              totalPrice: 100,
              status: 'confirmed',
              bookedAt: new Date().toISOString(),
              event: {
                id: 'e1',
                eventCode: 'UP-01',
                name: 'Upcoming Concert',
                venue: 'Arena',
                category: 'concert',
                dateTime: new Date(Date.now() + 86400000).toISOString(),
                ticketPrice: 50,
                seatsAvailable: 10,
              },
            },
            {
              id: 'b2',
              user: 'u1',
              tickets: 1,
              unitPrice: 30,
              totalPrice: 30,
              status: 'cancelled',
              bookedAt: new Date().toISOString(),
              event: {
                id: 'e2',
                eventCode: 'CAN-01',
                name: 'Cancelled Show',
                venue: 'Hall',
                category: 'theatre',
                dateTime: new Date(Date.now() + 86400000).toISOString(),
                ticketPrice: 30,
                seatsAvailable: 20,
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderMyBookings();

    await waitFor(() => {
      expect(screen.getByText('Upcoming Concert')).toBeInTheDocument();
    });

    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();
    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);
  });

  it('calls POST /api/bookings/:id/cancel when user cancels an eligible booking', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            bookings: [
              {
                id: 'b1',
                user: 'u1',
                tickets: 2,
                unitPrice: 50,
                totalPrice: 100,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                event: {
                  id: 'e1',
                  eventCode: 'UP-01',
                  name: 'Upcoming Concert',
                  venue: 'Arena',
                  category: 'concert',
                  dateTime: new Date(Date.now() + 86400000).toISOString(),
                  ticketPrice: 50,
                  seatsAvailable: 10,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            booking: { id: 'b1', status: 'cancelled' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ bookings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    renderMyBookings();

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /cancel booking/i })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    await waitFor(() => {
      const cancelCall = fetchSpy.mock.calls.find((c) =>
        String(c[0]).includes('/api/bookings/b1/cancel')
      );
      expect(cancelCall).toBeDefined();
    });
  });
});
