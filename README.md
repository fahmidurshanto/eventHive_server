# EventHive Server — Event & Ticket Booking Platform

A modular, layered backend API for managing community events, ticket reservations with real-time seat inventory, and role-based access control (`attendee` and `organizer`).

## Live Links

- **Live Deployment:** https://event-hive-server-red.vercel.app
- **Technical Interview Video:** https://drive.google.com/file/d/1gQqH8FLCkJHxvVcbu-ORFsPnLQF0FttM/view

## Tech Stack

- **Runtime & Language:** Node.js (LTS), TypeScript (`strict: true`)
- **Framework:** Express 5.x (feature-based modular architecture: `route → controller → service → repository`)
- **Database:** PostgreSQL with native `pg` (`Pool`) and parameterized raw SQL queries
- **Authentication & Security:** `bcrypt` password hashing, `jsonwebtoken` (JWT)
- **Validation & Error Handling:** Zod validation middleware + centralized `AppError` error handler

## Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── schema.sql
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── types/
    │   └── express.d.ts
    ├── utils/
    │   ├── AppError.ts
    │   └── sendResponse.ts
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/fahmidurshanto/eventHive_server.git
   cd eventHive_server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://username:password@host:5432/eventhive_db?sslmode=require
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   ```

4. **Initialize database tables**
   Run `schema.sql` against your PostgreSQL database:
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```

5. **Run the server**
   - Development:
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

## API Endpoints

All protected endpoints accept either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`role` defaults to `attendee`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and receive JWT token |

### Events

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | Organizer | Create a new event (`available_seats = total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events (supports optional `?search=` query) |
| `GET` | `/api/v1/events/:id` | Public | Get single event details with organizer info |
| `PATCH` | `/api/v1/events/:id` | Organizer (Owner) | Partially update event fields with seat recalculation |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete event (blocked if confirmed bookings exist) |

### Bookings

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets (organizers cannot book own events) |
| `GET` | `/api/v1/bookings` | Authenticated | View logged-in user's booking history (newest first) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel a confirmed booking and restore available seats |

### Standard Response Format

- **Success:**
  ```json
  {
    "success": true,
    "message": "Operation description",
    "data": {}
  }
  ```
- **Error:**
  ```json
  {
    "success": false,
    "message": "Validation Error",
    "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
  }
  ```

