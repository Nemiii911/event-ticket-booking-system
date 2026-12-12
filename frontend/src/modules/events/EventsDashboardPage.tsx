import { useState } from 'react';
import { Alert } from '../../components/ui/Alert';
import { EventDto } from '../../types';
import { BookTicketsModal } from './components/BookTicketsModal';
import { EventCard } from './components/EventCard';
import { EventSearchBar } from './components/EventSearchBar';
import { EventSearchFilters, useEvents } from './hooks/useEvents';

export function EventsDashboardPage() {
  const [filters, setFilters] = useState<EventSearchFilters>({});
  const [selectedEvent, setSelectedEvent] = useState<EventDto | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { data: events, isLoading, isError, error } = useEvents(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
        <p className="mt-1 text-sm text-slate-500">
          Discover concerts, conferences, sports, and theatre near you.
        </p>
      </div>

      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <EventSearchBar onSearch={setFilters} />

      {isLoading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      )}

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : 'Failed to load events'}
        </Alert>
      )}

      {!isLoading && !isError && events && events.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            No upcoming events match your criteria.
          </p>
        </div>
      )}

      {!isLoading && !isError && events && events.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBookClick={(ev) => {
                setSuccessMessage(null);
                setSelectedEvent(ev);
              }}
            />
          ))}
        </div>
      )}

      <BookTicketsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onSuccess={(msg) => setSuccessMessage(msg)}
      />
    </div>
  );
}
