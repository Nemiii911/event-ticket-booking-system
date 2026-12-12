import { EventDocument, EventModel } from './event.model.js';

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
}
