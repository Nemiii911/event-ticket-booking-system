import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { EventDto } from '../../../types';

export function EventCard({
  event,
  onBookClick,
}: {
  event: EventDto;
  onBookClick?: (event: EventDto) => void;
}) {
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const cannotBook = isSoldOut || hasStarted;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <Badge variant="indigo">{event.category}</Badge>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {isSoldOut ? (
                <span className="font-semibold text-red-600">Sold out</span>
              ) : (
                `${event.seatsAvailable} seats left`
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="text-xs text-slate-500">Price</span>
          <p className="text-lg font-bold text-slate-900">
            ${event.ticketPrice.toFixed(2)}
          </p>
        </div>

        <button
          type="button"
          disabled={cannotBook}
          onClick={() => onBookClick?.(event)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          {hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </article>
  );
}
