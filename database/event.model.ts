import { Schema, model, models, Document, Model } from 'mongoose';

// Strongly typed Event document shape.
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // stored as ISO date (YYYY-MM-DD)
  time: string; // stored as HH:MM (24-hour format)
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    // Stored as a normalized ISO date string (YYYY-MM-DD).
    date: { type: String, required: true },
    // Stored as a normalized 24-hour time string (HH:MM).
    time: { type: String, required: true },
    mode: { type: String, required: true, trim: true },
    audience: { type: String, required: true, trim: true },
    agenda: { type: [String], required: true, default: [] },
    organizer: { type: String, required: true, trim: true },
    tags: { type: [String], required: true, default: [] },
  },
  {
    timestamps: true, // createdAt and updatedAt are managed automatically.
  },
);

// Unique index for slug to enforce URL uniqueness at the database level.
EventSchema.index({ slug: 1 }, { unique: true });

// Helper to generate URL-friendly slugs from titles.
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric chars
    .replace(/\s+/g, '-') // replace spaces with dashes
    .replace(/-+/g, '-'); // collapse multiple dashes
}

// Normalize a date string to ISO (YYYY-MM-DD); throws on invalid dates.
function normalizeDateToISO(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid event date; unable to parse.');
  }
  return date.toISOString().split('T')[0];
}

// Normalize time to HH:MM (24-hour). Expects something parseable like HH:MM or H:MM.
function normalizeTimeToHHMM(timeStr: string): string {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    throw new Error('Invalid event time; expected format HH:MM.');
  }

  const hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error('Invalid event time; hours must be 0-23 and minutes 0-59.');
  }

  const hh = hours.toString().padStart(2, '0');
  const mm = minutes.toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

// Pre-save hook for slug generation, date/time normalization, and basic validation.
EventSchema.pre<IEvent>('save', function preSave(next) {
  try {
    // Validate required string fields are non-empty.
    const requiredStringFields: Array<keyof IEvent> = [
      'title',
      'description',
      'overview',
      'image',
      'venue',
      'location',
      'date',
      'time',
      'mode',
      'audience',
      'organizer',
    ];

    for (const field of requiredStringFields) {
      const value = this[field];
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new Error(`Field "${String(field)}" is required and must be a non-empty string.`);
      }
    }

    // Ensure agenda and tags arrays are present and non-empty.
    if (!Array.isArray(this.agenda) || this.agenda.length === 0) {
      throw new Error('Field "agenda" is required and must contain at least one item.');
    }

    if (!Array.isArray(this.tags) || this.tags.length === 0) {
      throw new Error('Field "tags" is required and must contain at least one item.');
    }

    // Regenerate slug only if title changed.
    if (this.isModified('title') || !this.slug) {
      this.slug = generateSlug(this.title);
    }

    // Normalize date and time formats.
    if (this.isModified('date')) {
      this.date = normalizeDateToISO(this.date);
    }

    if (this.isModified('time')) {
      this.time = normalizeTimeToHHMM(this.time);
    }

    next();
  } catch (error) {
    next(error as Error);
  }
});

export const Event: Model<IEvent> = models.Event || model<IEvent>('Event', EventSchema);
