import { useState } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { ApiError } from '../../services/apiClient';
import { EventDto } from '../../types';
import { AddSeatsModal } from './components/AddSeatsModal';
import { EventFormModal } from './components/EventFormModal';
import { EventMutationPayload, useAdminEvents } from './hooks/useAdminEvents';
import { useEvents } from './hooks/useEvents';

export function AdminDashboardPage() {
  const { data: events, isLoading, isError, error } = useEvents({});
  const { createEvent, updateEvent, deleteEvent, addSeats } = useAdminEvents();

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventDto | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventDto | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const handleSaveEvent = async (payload: EventMutationPayload) => {
    setModalError(null);
    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({ id: editingEvent.id, payload });
        setBanner(`Updated event "${payload.name}".`);
      } else {
        await createEvent.mutateAsync(payload);
        setBanner(`Created event "${payload.name}".`);
      }
      setFormOpen(false);
      setEditingEvent(null);
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Operation failed.');
    }
  };

  const handleAddSeats = async (seats: number) => {
    if (!seatsEvent) return;
    setModalError(null);
    try {
      const updated = await addSeats.mutateAsync({ id: seatsEvent.id, seats });
      setBanner(`Added ${seats} seats to "${updated.name}".`);
      setSeatsEvent(null);
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Unable to add seats.');
    }
  };

  const handleDelete = async (event: EventDto) => {
    setBanner(null);
    try {
      await deleteEvent.mutateAsync(event.id);
      setBanner(`Deleted event "${event.name}".`);
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : 'Unable to delete event.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Event Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, delete events, and manage seat inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setEditingEvent(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Create Event</span>
        </button>
      </div>

      {banner && <Alert variant="success">{banner}</Alert>}

      {isLoading && <p className="text-sm text-slate-500">Loading events...</p>}
      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : 'Failed to load events'}
        </Alert>
      )}

      {!isLoading && !isError && events && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {ev.eventCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{ev.name}</p>
                      <p className="text-xs text-slate-500">{ev.venue}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="indigo">{ev.category}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(ev.dateTime).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${ev.ticketPrice.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {ev.seatsAvailable}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setSeatsEvent(ev);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Armchair className="h-3.5 w-3.5" />
                          <span>Add Seats</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setEditingEvent(ev);
                            setFormOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ev)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {events.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No upcoming events found. Click &ldquo;Create Event&rdquo; to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EventFormModal
        open={formOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSaveEvent}
        isPending={createEvent.isPending || updateEvent.isPending}
        errorMessage={modalError}
      />

      <AddSeatsModal
        event={seatsEvent}
        onClose={() => setSeatsEvent(null)}
        onConfirm={handleAddSeats}
        isPending={addSeats.isPending}
        errorMessage={modalError}
      />
    </div>
  );
}
