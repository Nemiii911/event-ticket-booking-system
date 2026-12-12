import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../../services/apiClient';
import { BookingDto } from '../../../types';

export function useBookTickets() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      eventId,
      tickets,
    }: {
      eventId: string;
      tickets: number;
    }) => {
      const data = await apiRequest<{ booking: BookingDto }>(
        `/api/events/${eventId}/book`,
        {
          method: 'POST',
          body: JSON.stringify({ tickets }),
        }
      );
      return data.booking;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
