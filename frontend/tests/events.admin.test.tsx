import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/hooks/useAuth';
import { AdminDashboardPage } from '../src/modules/events/AdminDashboardPage';

function renderAdmin() {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({
      token: 'admin-jwt',
      user: { id: 'a1', name: 'Admin', email: 'admin@test.com', role: 'admin' },
    })
  );
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>
          <AdminDashboardPage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

const sampleEvent = {
  id: 'e1',
  eventCode: 'ADM-01',
  name: 'Admin Gala',
  venue: 'Main Hall',
  category: 'conference',
  dateTime: new Date(Date.now() + 86400000 * 3).toISOString(),
  ticketPrice: 90,
  seatsAvailable: 100,
};

describe('AdminDashboardPage (WI-014)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('creates a new event via POST /api/events', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ event: sampleEvent }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [sampleEvent] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    renderAdmin();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create event/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /create event/i }));
    await user.type(screen.getByLabelText(/event code/i), 'ADM-01');
    await user.type(screen.getByLabelText(/event name/i), 'Admin Gala');
    await user.type(screen.getByLabelText(/venue/i), 'Main Hall');
    await user.type(screen.getByLabelText(/category/i), 'conference');
    await user.type(screen.getByLabelText(/date & time/i), '2027-06-15T18:00');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '90');
    await user.clear(screen.getByLabelText(/seats available/i));
    await user.type(screen.getByLabelText(/seats available/i), '100');

    await user.click(screen.getByRole('button', { name: /save event/i }));

    await waitFor(() => {
      const createCall = fetchSpy.mock.calls.find(
        (c) => String(c[0]).endsWith('/api/events') && c[1]?.method === 'POST'
      );
      expect(createCall).toBeDefined();
    });
  });

  it('adds seats and deletes an event', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [sampleEvent] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ event: { ...sampleEvent, seatsAvailable: 150 } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [sampleEvent] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Event deleted' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    renderAdmin();

    await waitFor(() => {
      expect(screen.getByText('Admin Gala')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /add seats/i }));
    await user.clear(screen.getByLabelText(/seats to add/i));
    await user.type(screen.getByLabelText(/seats to add/i), '50');
    await user.click(screen.getByRole('button', { name: /confirm seats/i }));

    await waitFor(() => {
      const addSeatsCall = fetchSpy.mock.calls.find((c) =>
        String(c[0]).includes('/api/events/e1/add-seats')
      );
      expect(addSeatsCall).toBeDefined();
    });

    await user.click(screen.getByRole('button', { name: /delete/i }));
    await waitFor(() => {
      const delCall = fetchSpy.mock.calls.find(
        (c) => String(c[0]).includes('/api/events/e1') && c[1]?.method === 'DELETE'
      );
      expect(delCall).toBeDefined();
    });
  });
});
