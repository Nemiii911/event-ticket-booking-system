import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../../services/apiClient';
import { EventDto } from '../../../types';

export interface EventMutationPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export function useAdminEvents() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['events'] });
  };

  const createEvent = useMutation({
    mutationFn: async (payload: EventMutationPayload) => {
      const data = await apiRequest<{ event: EventDto }>('/api/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.event;
    },
    onSuccess: invalidate,
  });

  const updateEvent = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<EventMutationPayload>;
    }) => {
      const data = await apiRequest<{ event: EventDto }>(`/api/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.event;
    },
    onSuccess: invalidate,
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest<{ message: string }>(`/api/events/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: invalidate,
  });

  const addSeats = useMutation({
    mutationFn: async ({ id, seats }: { id: string; seats: number }) => {
      const data = await apiRequest<{ event: EventDto }>(
        `/api/events/${id}/add-seats`,
        {
          method: 'POST',
          body: JSON.stringify({ seats }),
        }
      );
      return data.event;
    },
    onSuccess: invalidate,
  });

  return { createEvent, updateEvent, deleteEvent, addSeats };
}
