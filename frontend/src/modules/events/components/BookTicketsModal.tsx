import { FormEvent, useState } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { ApiError } from '../../../services/apiClient';
import { EventDto } from '../../../types';
import { useBookTickets } from '../hooks/useBookTickets';

export function BookTicketsModal({
  event,
  onClose,
  onSuccess,
}: {
  event: EventDto | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [ticketsInput, setTicketsInput] = useState('1');
  const [validationError, setValidationError] = useState<string | null>(null);
  const bookMutation = useBookTickets();

  if (!event) return null;

  const parsedTickets = Number(ticketsInput);
  const isValidCount =
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1 &&
    parsedTickets <= event.seatsAvailable;

  const totalPreview = isValidCount
    ? (parsedTickets * event.ticketPrice).toFixed(2)
    : '0.00';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!Number.isInteger(parsedTickets) || parsedTickets < 1) {
      setValidationError('Please enter a whole number of at least 1 ticket.');
      return;
    }
    if (parsedTickets > event.seatsAvailable) {
      setValidationError(
        `Only ${event.seatsAvailable} seat(s) available for this event.`
      );
      return;
    }

    try {
      const booking = await bookMutation.mutateAsync({
        eventId: event.id,
        tickets: parsedTickets,
      });
      onSuccess(
        `Booking confirmed for ${booking.tickets} ticket(s) to ${event.name} ($${booking.totalPrice.toFixed(2)}).`
      );
      onClose();
    } catch (err) {
      setValidationError(
        err instanceof ApiError ? err.message : 'Unable to complete booking.'
      );
    }
  };

  return (
    <Modal open={Boolean(event)} title={`Book Tickets — ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          <p>
            <span className="font-medium text-slate-800">Venue:</span> {event.venue}
          </p>
          <p>
            <span className="font-medium text-slate-800">Available seats:</span>{' '}
            {event.seatsAvailable}
          </p>
          <p>
            <span className="font-medium text-slate-800">Price per ticket:</span> $
            {event.ticketPrice.toFixed(2)}
          </p>
        </div>

        {validationError && <Alert variant="error">{validationError}</Alert>}

        <div>
          <label
            htmlFor="tickets-qty"
            className="block text-sm font-medium text-slate-700"
          >
            Number of Tickets
          </label>
          <input
            id="tickets-qty"
            type="number"
            min={1}
            max={event.seatsAvailable}
            step={1}
            value={ticketsInput}
            onChange={(e) => setTicketsInput(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3">
          <span className="text-sm font-medium text-indigo-900">Total Price</span>
          <span className="text-lg font-bold text-indigo-700">${totalPreview}</span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={bookMutation.isPending}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {bookMutation.isPending ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
