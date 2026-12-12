import { FilterQuery } from 'mongoose';
import { EventDocument } from './event.model.js';
import { SearchEventsDto } from './event.validators.js';

type FilterStrategy = (
  criteria: SearchEventsDto,
  filter: FilterQuery<EventDocument>
) => void;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const filterStrategies: FilterStrategy[] = [
  (c, filter) => {
    if (c.name) {
      filter.name = { $regex: escapeRegex(c.name), $options: 'i' };
    }
  },
  (c, filter) => {
    if (c.venue) {
      filter.venue = { $regex: escapeRegex(c.venue), $options: 'i' };
    }
  },
  (c, filter) => {
    if (c.category) {
      filter.category = c.category;
    }
  },
  (c, filter) => {
    if (c.startDate || c.endDate) {
      filter.dateTime = {
        ...(c.startDate ? { $gte: c.startDate } : {}),
        ...(c.endDate ? { $lte: c.endDate } : {}),
      };
    }
  },
  (c, filter) => {
    if (c.minPrice !== undefined || c.maxPrice !== undefined) {
      filter.ticketPrice = {
        ...(c.minPrice !== undefined ? { $gte: c.minPrice } : {}),
        ...(c.maxPrice !== undefined ? { $lte: c.maxPrice } : {}),
      };
    }
  },
];

/**
 * Applies all search filter strategies to construct a MongoDB FilterQuery.
 */
export function buildEventSearchFilter(
  criteria: SearchEventsDto
): FilterQuery<EventDocument> {
  const filter: FilterQuery<EventDocument> = {};
  for (const applyStrategy of filterStrategies) {
    applyStrategy(criteria, filter);
  }
  return filter;
}
