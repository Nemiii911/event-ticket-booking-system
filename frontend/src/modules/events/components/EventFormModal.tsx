import { FormEvent, useEffect, useState } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { EventDto } from '../../../types';
import { EventMutationPayload } from '../hooks/useAdminEvents';

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function EventFormModal({
  open,
  initialEvent,
  onClose,
  onSubmit,
  isPending,
  errorMessage,
}: {
  open: boolean;
  initialEvent: EventDto | null;
  onClose: () => void;
  onSubmit: (payload: EventMutationPayload) => Promise<void>;
  isPending: boolean;
  errorMessage: string | null;
}) {
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('50');
  const [seatsAvailable, setSeatsAvailable] = useState('100');

  useEffect(() => {
    if (initialEvent) {
      setEventCode(initialEvent.eventCode);
      setName(initialEvent.name);
      setVenue(initialEvent.venue);
      setCategory(initialEvent.category);
      setDateTime(toLocalDateTimeInput(initialEvent.dateTime));
      setTicketPrice(String(initialEvent.ticketPrice));
      setSeatsAvailable(String(initialEvent.seatsAvailable));
    } else {
      setEventCode('');
      setName('');
      setVenue('');
      setCategory('concert');
      setDateTime('');
      setTicketPrice('50');
      setSeatsAvailable('100');
    }
  }, [initialEvent, open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit({
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      dateTime: new Date(dateTime).toISOString(),
      ticketPrice: Number(ticketPrice),
      seatsAvailable: Number(seatsAvailable),
    });
  };

  return (
    <Modal
      open={open}
      title={initialEvent ? `Edit Event — ${initialEvent.name}` : 'Create New Event'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-code" className="block text-xs font-medium text-slate-700">
              Event Code
            </label>
            <input
              id="ev-code"
              required
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="ROCK-2026"
            />
          </div>
          <div>
            <label htmlFor="ev-cat" className="block text-xs font-medium text-slate-700">
              Category
            </label>
            <input
              id="ev-cat"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="concert"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ev-name" className="block text-xs font-medium text-slate-700">
            Event Name
          </label>
          <input
            id="ev-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ev-venue" className="block text-xs font-medium text-slate-700">
            Venue
          </label>
          <input
            id="ev-venue"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ev-dt" className="block text-xs font-medium text-slate-700">
            Date &amp; Time
          </label>
          <input
            id="ev-dt"
            type="datetime-local"
            required
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ev-price" className="block text-xs font-medium text-slate-700">
              Ticket Price ($)
            </label>
            <input
              id="ev-price"
              type="number"
              min={0}
              step="0.01"
              required
              value={ticketPrice}
              onChange={(e) => setTicketPrice(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ev-seats" className="block text-xs font-medium text-slate-700">
              Seats Available
            </label>
            <input
              id="ev-seats"
              type="number"
              min={0}
              step={1}
              required
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isPending ? 'Saving...' : 'Save Event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
