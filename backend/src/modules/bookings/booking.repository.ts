import { BookingDocument, BookingModel } from './booking.model.js';

export interface CreateBookingRecord {
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
}

export interface IBookingRepository {
  create(input: CreateBookingRecord): Promise<BookingDocument>;
}

export class BookingRepository implements IBookingRepository {
  async create(input: CreateBookingRecord): Promise<BookingDocument> {
    return BookingModel.create({
      ...input,
      status: 'confirmed',
      bookedAt: new Date(),
    });
  }
}
