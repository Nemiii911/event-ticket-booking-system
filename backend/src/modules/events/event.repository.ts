import { FilterQuery } from 'mongoose';
import { EventDocument, EventModel } from './event.model.js';
import { SearchEventsDto, UpdateEventDto } from './event.validators.js';

export interface CreateEventRecord {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdBy: string;
}

export interface IEventRepository {
  findByCode(eventCode: string): Promise<EventDocument | null>;
  findById(id: string): Promise<EventDocument | null>;
  create(input: CreateEventRecord): Promise<EventDocument>;
  findUpcoming(now: Date): Promise<EventDocument[]>;
  search(criteria: SearchEventsDto): Promise<EventDocument[]>;
  updateById(id: string, data: UpdateEventDto): Promise<EventDocument | null>;
  deleteById(id: string): Promise<EventDocument | null>;
  addSeats(id: string, seats: number): Promise<EventDocument | null>;
  reserveSeats(
    id: string,
    tickets: number,
    now: Date
  ): Promise<EventDocument | null>;
  releaseSeats(id: string, tickets: number): Promise<EventDocument | null>;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class EventRepository implements IEventRepository {
  async findByCode(eventCode: string): Promise<EventDocument | null> {
    return EventModel.findOne({ eventCode: eventCode.trim().toUpperCase() }).exec();
  }

  async findById(id: string): Promise<EventDocument | null> {
    return EventModel.findById(id).exec();
  }

  async create(input: CreateEventRecord): Promise<EventDocument> {
    return EventModel.create({
      ...input,
      eventCode: input.eventCode.trim().toUpperCase(),
      category: input.category.trim().toLowerCase(),
    });
  }

  async findUpcoming(now: Date): Promise<EventDocument[]> {
    return EventModel.find({ dateTime: { $gt: now } })
      .sort({ dateTime: 1 })
      .exec();
  }

  async search(criteria: SearchEventsDto): Promise<EventDocument[]> {
    const filter: FilterQuery<EventDocument> = {};

    if (criteria.name) {
      filter.name = { $regex: escapeRegex(criteria.name), $options: 'i' };
    }
    if (criteria.venue) {
      filter.venue = { $regex: escapeRegex(criteria.venue), $options: 'i' };
    }
    if (criteria.category) {
      filter.category = criteria.category;
    }
    if (criteria.startDate || criteria.endDate) {
      filter.dateTime = {
        ...(criteria.startDate ? { $gte: criteria.startDate } : {}),
        ...(criteria.endDate ? { $lte: criteria.endDate } : {}),
      };
    }
    if (criteria.minPrice !== undefined || criteria.maxPrice !== undefined) {
      filter.ticketPrice = {
        ...(criteria.minPrice !== undefined ? { $gte: criteria.minPrice } : {}),
        ...(criteria.maxPrice !== undefined ? { $lte: criteria.maxPrice } : {}),
      };
    }

    return EventModel.find(filter).sort({ dateTime: 1 }).exec();
  }

  async updateById(
    id: string,
    data: UpdateEventDto
  ): Promise<EventDocument | null> {
    return EventModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();
  }

  async deleteById(id: string): Promise<EventDocument | null> {
    return EventModel.findByIdAndDelete(id).exec();
  }

  async addSeats(id: string, seats: number): Promise<EventDocument | null> {
    return EventModel.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: seats } },
      { new: true }
    ).exec();
  }

  /**
   * Atomically decrements seatsAvailable only if the event is in the future
   * and has enough available seats, preventing overbooking under concurrency.
   */
  async reserveSeats(
    id: string,
    tickets: number,
    now: Date
  ): Promise<EventDocument | null> {
    return EventModel.findOneAndUpdate(
      {
        _id: id,
        dateTime: { $gt: now },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    ).exec();
  }

  async releaseSeats(id: string, tickets: number): Promise<EventDocument | null> {
    return EventModel.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: tickets } },
      { new: true }
    ).exec();
  }
}
