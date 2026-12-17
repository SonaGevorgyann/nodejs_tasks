# User Importer

Backend for managing users, importing them from a JSON file and keeping an audit of each import.

Built with TypeScript, Express, TypeORM, PostgreSQL and Multer.

## Requirements

- Node.js 20 or later
- PostgreSQL

## Setup

All commands below run inside the `server` folder:

```bash
cd server
```

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database.

3. Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

## Running

Development (restarts on changes):

```bash
npm run dev
```

Production:

```bash
npm run build
npm start
```

The server listens on `PORT` (default `3000`).

**Database schema:** `synchronize: true` creates and updates tables automatically. It is for development only, because it can delete data when entities change. Use migrations in production.

## Tests

Create a PostgreSQL database called `importer_test`. Then, inside `server`, run:

```bash
npm test
```

## Importing users

Put the input file at `server/input/incoming.json`. It must contain a JSON array of user records. Then run:

```bash
curl -X POST http://localhost:3000/api/import
```

- New users are created and changed users are updated. Users are matched by their external ID.
- Invalid records and repeated IDs are skipped.
- Each audit stores the number of imported and skipped records, and links every accepted user.
- Only one import can run at a time. A second request gets `409`.

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/users` | List users |
| GET | `/api/users/:id` | Get a user with their audits |
| POST | `/api/users` | Create a user: `{ "name": "Anna" }` |
| PUT | `/api/users/:id` | Replace `name` and `picture`. An omitted picture is removed |
| PATCH | `/api/users/:id` | Update `name`, `picture` or both |
| DELETE | `/api/users/:id` | Delete a user |
| POST | `/api/users/:id/picture` | Upload a picture (multipart field `picture`) |
| DELETE | `/api/users/:id/picture` | Remove a user's picture |
| POST | `/api/import` | Run an import |
| GET | `/api/audits` | List audits, newest first |
| GET | `/api/audits/:id` | Get an audit with its users |

Audits show users' current data, not a snapshot from the time of the import.

## Errors

Errors are returned as `{ "error": "message" }`.

| Status | Meaning |
|---|---|
| 400 | Invalid input |
| 404 | User or audit not found |
| 409 | Import already running |
| 413 | Uploaded file is too large |
| 500 | Server error |