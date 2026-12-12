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

describe('EventsDashboardPage (WI-011)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('displays upcoming events fetched from /api/events', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          events: [
            {
              id: 'e1',
              eventCode: 'CONC-01',
              name: 'Symphony Live',
              venue: 'Grand Hall',
              category: 'concert',
              dateTime: new Date(Date.now() + 86400000).toISOString(),
              ticketPrice: 75,
              seatsAvailable: 42,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Symphony Live')).toBeInTheDocument();
    });
    expect(screen.getByText(/Grand Hall/i)).toBeInTheDocument();
    expect(screen.getByText(/CONC-01/i)).toBeInTheDocument();
    expect(screen.getByText(/42 seats left/i)).toBeInTheDocument();
  });

  it('calls /api/events/search with filter query params when searching', async () => {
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
        new Response(
          JSON.stringify({
            events: [
              {
                id: 'e2',
                eventCode: 'TECH-01',
                name: 'React Summit',
                venue: 'Expo Center',
                category: 'conference',
                dateTime: new Date(Date.now() + 86400000).toISOString(),
                ticketPrice: 120,
                seatsAvailable: 10,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText(/No upcoming events/i)).toBeInTheDocument();
    });

    await user.type(screen.getByPlaceholderText(/search by event name/i), 'React');
    await user.selectOptions(screen.getByLabelText(/category/i), 'conference');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByText('React Summit')).toBeInTheDocument();
    });

    const lastCallUrl = String(fetchSpy.mock.calls.at(-1)?.[0]);
    expect(lastCallUrl).toContain('/api/events/search?');
    expect(lastCallUrl).toContain('name=React');
    expect(lastCallUrl).toContain('category=conference');
  });
});
