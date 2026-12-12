import { AppError } from '../../shared/errors/AppError.js';
import { IEventRepository } from '../events/event.repository.js';
import { BookingDocument, BookingStatus } from './booking.model.js';
import { IBookingRepository } from './booking.repository.js';

export interface BookingResponseDto {
  id: string;
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string;
}

export function toBookingDto(doc: BookingDocument): BookingResponseDto {
  return {
    id: doc._id.toString(),
    user: doc.user.toString(),
    event: doc.event.toString(),
    tickets: doc.tickets,
    unitPrice: doc.unitPrice,
    totalPrice: doc.totalPrice,
    status: doc.status,
    bookedAt: doc.bookedAt.toISOString(),
    ...(doc.cancelledAt ? { cancelledAt: doc.cancelledAt.toISOString() } : {}),
  };
}

export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  /**
   * Books tickets for an upcoming event using atomic seat reservation.
   */
  async bookTickets(
    eventId: string,
    userId: string,
    tickets: number
  ): Promise<BookingResponseDto> {
    const now = new Date();
    const reservedEvent = await this.eventRepository.reserveSeats(
      eventId,
      tickets,
      now
    );

    if (!reservedEvent) {
      const existing = await this.eventRepository.findById(eventId);
      if (!existing) {
        throw AppError.notFound('Event not found');
      }
      if (existing.dateTime <= now) {
        throw AppError.badRequest('Cannot book tickets for a past event');
      }
      throw AppError.conflict(
        `Only ${existing.seatsAvailable} seat(s) available for this event`
      );
    }

    try {
      const booking = await this.bookingRepository.create({
        user: userId,
        event: eventId,
        tickets,
        unitPrice: reservedEvent.ticketPrice,
        totalPrice: Number((reservedEvent.ticketPrice * tickets).toFixed(2)),
      });
      return toBookingDto(booking);
    } catch (err) {
      await this.eventRepository.releaseSeats(eventId, tickets);
      throw err;
    }
  }
}
