import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../../services/apiClient';
import { EventDto } from '../../../types';

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export function hasActiveFilters(filters: EventSearchFilters): boolean {
  return Object.values(filters).some((v) => v !== undefined && v.trim() !== '');
}

export function buildSearchQueryString(filters: EventSearchFilters): string {
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(filters)) {
    if (val !== undefined && val.trim() !== '') {
      params.set(key, val.trim());
    }
  }
  return params.toString();
}

export function useEvents(filters: EventSearchFilters) {
  const filtering = hasActiveFilters(filters);
  const queryString = filtering ? buildSearchQueryString(filters) : '';

  return useQuery({
    queryKey: ['events', filtering ? queryString : 'upcoming'],
    queryFn: async () => {
      const url = filtering
        ? `/api/events/search?${queryString}`
        : '/api/events';
      const data = await apiRequest<{ events: EventDto[] }>(url);
      return data.events;
    },
  });
}
