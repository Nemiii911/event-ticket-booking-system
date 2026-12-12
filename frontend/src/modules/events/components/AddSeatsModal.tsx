import { FormEvent, useState } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { EventDto } from '../../../types';

export function AddSeatsModal({
  event,
  onClose,
  onConfirm,
  isPending,
  errorMessage,
}: {
  event: EventDto | null;
  onClose: () => void;
  onConfirm: (seats: number) => Promise<void>;
  isPending: boolean;
  errorMessage: string | null;
}) {
  const [seats, setSeats] = useState('25');

  if (!event) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onConfirm(Number(seats));
  };

  return (
    <Modal open={Boolean(event)} title={`Add Seats — ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}
        <p className="text-sm text-slate-600">
          Current seats available: <span className="font-semibold">{event.seatsAvailable}</span>
        </p>
        <div>
          <label htmlFor="seats-to-add" className="block text-sm font-medium text-slate-700">
            Seats to Add
          </label>
          <input
            id="seats-to-add"
            type="number"
            min={1}
            step={1}
            required
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2">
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
            {isPending ? 'Adding...' : 'Confirm Seats'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
