import { pool } from '../../config/db';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

const UPDATABLE_COLUMNS = new Set([
  'title',
  'description',
  'category',
  'date',
  'location',
  'total_seats',
  'available_seats',
  'price',
]);

export const insertEvent = async (
  data: CreateEventInput & { organizer_id: number }
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
       title, description, category, date, location,
       total_seats, available_seats, price, organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING id, title, description, category, date, location,
               total_seats, available_seats, price, organizer_id,
               created_at, updated_at`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      data.organizer_id,
    ]
  );
  return result.rows[0]!;
};

export const findAllEvents = async (search?: string): Promise<EventRecord[]> => {
  if (search && search.trim().length > 0) {
    const pattern = `%${search.trim()}%`;
    const result = await pool.query<EventRecord>(
      `SELECT id, title, description, category, date, location,
              total_seats, available_seats, price, organizer_id,
              created_at, updated_at
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [pattern]
    );
    return result.rows;
  }

  const result = await pool.query<EventRecord>(
    `SELECT id, title, description, category, date, location,
            total_seats, available_seats, price, organizer_id,
            created_at, updated_at
     FROM events
     ORDER BY created_at DESC`
  );
  return result.rows;
};

export const findEventById = async (id: number): Promise<EventRecord | null> => {
  const result = await pool.query<EventRecord>(
    `SELECT id, title, description, category, date, location,
            total_seats, available_seats, price, organizer_id,
            created_at, updated_at
     FROM events
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

export const findEventWithOrganizerById = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<
    EventRecord & {
      organizer_user_id: number;
      organizer_name: string;
      organizer_email: string;
    }
  >(
    `SELECT e.id, e.title, e.description, e.category, e.date, e.location,
            e.total_seats, e.available_seats, e.price, e.organizer_id,
            e.created_at, e.updated_at,
            u.id AS organizer_user_id, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_user_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

export const getConfirmedTicketsSold = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ sold: string }>(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return Number(result.rows[0]?.sold ?? 0);
};

export const updateEventById = async (
  id: number,
  fields: UpdateEventInput & { available_seats?: number }
): Promise<EventRecord> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && UPDATABLE_COLUMNS.has(key)) {
      setClauses.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex += 1;
    }
  }

  setClauses.push('updated_at = NOW()');
  values.push(id);

  const result = await pool.query<EventRecord>(
    `UPDATE events
     SET ${setClauses.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING id, title, description, category, date, location,
               total_seats, available_seats, price, organizer_id,
               created_at, updated_at`,
    values
  );

  return result.rows[0]!;
};

export const hasConfirmedBookingsForEvent = async (eventId: number): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed'
     ) AS exists`,
    [eventId]
  );
  return result.rows[0]?.exists ?? false;
};

export const deleteEventById = async (id: number): Promise<void> => {
  await pool.query('DELETE FROM events WHERE id = $1', [id]);
};

