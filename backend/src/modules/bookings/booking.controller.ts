import { NextFunction, Request, Response } from 'express';
import { BookingService } from './booking.service.js';
import { BookTicketsDto } from './booking.validators.js';

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { tickets } = req.body as BookTicketsDto;
      const booking = await this.bookingService.bookTickets(
        req.params.id as string,
        req.user!.id,
        tickets
      );
      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  };

  getMyBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const bookings = await this.bookingService.getMyBookings(req.user!.id);
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  cancel = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const booking = await this.bookingService.cancelBooking(
        req.params.id as string,
        req.user!.id
      );
      res.status(200).json({ booking });
    } catch (err) {
      next(err);
    }
  };
}
