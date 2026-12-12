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
}
