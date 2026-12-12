import { AppError } from '../../shared/errors/AppError.js';
import { EventDocument } from './event.model.js';
import { IEventRepository } from './event.repository.js';
import { CreateEventDto, SearchEventsDto } from './event.validators.js';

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
}
