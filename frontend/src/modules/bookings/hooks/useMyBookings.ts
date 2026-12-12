import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../../services/apiClient';
import { BookingDto, BookingWithEventDto } from '../../../types';

export function useMyBookings() {
  return useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: async () => {
      const data = await apiRequest<{ bookings: BookingWithEventDto[] }>(
        '/api/bookings/me'
      );
      return data.bookings;
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const data = await apiRequest<{ booking: BookingDto }>(
        `/api/bookings/${bookingId}/cancel`,
        { method: 'POST' }
      );
      return data.booking;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}
