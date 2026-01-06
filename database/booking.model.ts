import { Schema, model, models, Document, Model, Types } from 'mongoose';
import { Event } from './event.model';

// Strongly typed Booking document shape.
export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true, // createdAt and updatedAt are managed automatically.
  },
);

// Index on eventId for faster lookups of bookings by event.
BookingSchema.index({ eventId: 1 });

// Simple RFC5322-like email validation regex (sufficient for most production use cases).
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Pre-save hook to validate email format and ensure the referenced event exists.
BookingSchema.pre<IBooking>('save', async function preSave(next) {
  try {
    // Validate email format.
    if (!EMAIL_REGEX.test(this.email)) {
      throw new Error('Invalid email address.');
    }

    // Ensure the referenced event exists before creating the booking.
    const eventExists = await Event.exists({ _id: this.eventId }).lean();
    if (!eventExists) {
      throw new Error('Cannot create booking: referenced event does not exist.');
    }

    next();
  } catch (error) {
    next(error as Error);
  }
});

export const Booking: Model<IBooking> = models.Booking || model<IBooking>('Booking', BookingSchema);
