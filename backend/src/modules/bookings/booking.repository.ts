import { EventDocument } from '../events/event.model.js';
import { BookingDocument, BookingModel } from './booking.model.js';

export interface CreateBookingRecord {
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
}

export type PopulatedBookingDocument = Omit<BookingDocument, 'event'> & {
  event: EventDocument | null;
};

export interface IBookingRepository {
  create(input: CreateBookingRecord): Promise<BookingDocument>;
  findByUserWithEvent(userId: string): Promise<PopulatedBookingDocument[]>;
  findById(id: string): Promise<BookingDocument | null>;
  cancelConfirmed(
    id: string,
    userId: string,
    cancelledAt: Date
  ): Promise<BookingDocument | null>;
}

export class BookingRepository implements IBookingRepository {
  async create(input: CreateBookingRecord): Promise<BookingDocument> {
    return BookingModel.create({
      ...input,
      status: 'confirmed',
      bookedAt: new Date(),
    });
  }

  async findByUserWithEvent(
    userId: string
  ): Promise<PopulatedBookingDocument[]> {
    return BookingModel.find({ user: userId })
      .populate('event')
      .sort({ bookedAt: -1 })
      .exec() as unknown as Promise<PopulatedBookingDocument[]>;
  }

  async findById(id: string): Promise<BookingDocument | null> {
    return BookingModel.findById(id).exec();
  }

  async cancelConfirmed(
    id: string,
    userId: string,
    cancelledAt: Date
  ): Promise<BookingDocument | null> {
    return BookingModel.findOneAndUpdate(
      { _id: id, user: userId, status: 'confirmed' },
      { $set: { status: 'cancelled', cancelledAt } },
      { new: true }
    ).exec();
  }
}
