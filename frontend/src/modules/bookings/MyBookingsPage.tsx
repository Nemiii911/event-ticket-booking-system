import { useState } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { ApiError } from '../../services/apiClient';
import { useCancelBooking, useMyBookings } from './hooks/useMyBookings';

export function MyBookingsPage() {
  const { data: bookings, isLoading, isError, error } = useMyBookings();
  const cancelMutation = useCancelBooking();
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleCancel = async (bookingId: string) => {
    setFeedback(null);
    try {
      await cancelMutation.mutateAsync(bookingId);
      setFeedback({
        type: 'success',
        message: 'Booking cancelled and seats restored.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiError ? err.message : 'Unable to cancel booking.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-500">
          View your ticket reservations and cancel upcoming bookings before they start.
        </p>
      </div>

      {feedback && <Alert variant={feedback.type}>{feedback.message}</Alert>}

      {isLoading && (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : 'Failed to load bookings'}
        </Alert>
      )}

      {!isLoading && !isError && bookings && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            You have no bookings yet.
          </p>
        </div>
      )}

      {!isLoading && !isError && bookings && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventDate = booking.event
              ? new Date(booking.event.dateTime)
              : null;
            const canCancel =
              booking.status === 'confirmed' &&
              eventDate !== null &&
              eventDate.getTime() > Date.now();

            return (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <Badge
                      variant={
                        booking.status === 'confirmed' ? 'success' : 'danger'
                      }
                    >
                      {booking.status}
                    </Badge>
                    {booking.event && (
                      <span className="font-mono text-xs text-slate-400">
                        {booking.event.eventCode}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {booking.event?.name ?? 'Event removed'}
                  </h3>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    {booking.event && (
                      <>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          {booking.event.venue}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          {new Date(booking.event.dateTime).toLocaleString()}
                        </span>
                      </>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Ticket className="h-4 w-4 text-slate-400" />
                      {booking.tickets} ticket(s) · $
                      {booking.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
