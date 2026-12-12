import { AppError } from '../../shared/errors/AppError.js';
import { EventDocument } from './event.model.js';
import { IEventRepository } from './event.repository.js';
import { CreateEventDto, SearchEventsDto, UpdateEventDto } from './event.validators.js';

export interface EventResponseDto {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export function toEventDto(event: EventDocument): EventResponseDto {
  return {
    id: event._id.toString(),
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime.toISOString(),
    ticketPrice: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
  };
}

export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  /**
   * Creates a new event while enforcing unique eventCode (BR-001).
   */
  async createEvent(
    dto: CreateEventDto,
    adminUserId: string
  ): Promise<EventResponseDto> {
    const existing = await this.eventRepository.findByCode(dto.eventCode);
    if (existing) {
      throw AppError.conflict(`Event with code "${dto.eventCode}" already exists`);
    }

    const created = await this.eventRepository.create({
      ...dto,
      createdBy: adminUserId,
    });
    return toEventDto(created);
  }

  /**
   * Lists all upcoming events sorted chronologically.
   */
  async listUpcoming(): Promise<EventResponseDto[]> {
    const events = await this.eventRepository.findUpcoming(new Date());
    return events.map(toEventDto);
  }

  /**
   * Searches events by name, venue, category, date range, and price range.
   */
  async searchEvents(criteria: SearchEventsDto): Promise<EventResponseDto[]> {
    const events = await this.eventRepository.search(criteria);
    return events.map(toEventDto);
  }

  /**
   * Updates an event while enforcing unique eventCode (BR-001).
   */
  async updateEvent(
    id: string,
    dto: UpdateEventDto
  ): Promise<EventResponseDto> {
    if (dto.eventCode) {
      const existing = await this.eventRepository.findByCode(dto.eventCode);
      if (existing && existing._id.toString() !== id) {
        throw AppError.conflict(`Event with code "${dto.eventCode}" already exists`);
      }
    }

    const updated = await this.eventRepository.updateById(id, dto);
    if (!updated) {
      throw AppError.notFound('Event not found');
    }
    return toEventDto(updated);
  }

  /**
   * Deletes an event by ID.
   */
  async deleteEvent(id: string): Promise<void> {
    const deleted = await this.eventRepository.deleteById(id);
    if (!deleted) {
      throw AppError.notFound('Event not found');
    }
  }

  /**
   * Atomically adds seats to an event.
   */
  async addSeats(id: string, seats: number): Promise<EventResponseDto> {
    const updated = await this.eventRepository.addSeats(id, seats);
    if (!updated) {
      throw AppError.notFound('Event not found');
    }
    return toEventDto(updated);
  }
}
