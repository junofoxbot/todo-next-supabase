# Next.js Todo App with Local Supabase

Production-ready starter app using Next.js (App Router), TypeScript, and Supabase for todo CRUD.

## Features

- Type-safe Supabase access with generated-style DB types
- Local Supabase support using Supabase CLI
- Full CRUD endpoints:
  - `GET /api/todos`
  - `POST /api/todos`
  - `PATCH /api/todos/:id`
  - `DELETE /api/todos/:id`
- Request validation via Zod
- Consistent API error responses
- Strict TypeScript configuration

## Project Structure

```txt
todo-next-supabase/
  src/
    app/
      api/todos/route.ts
      api/todos/[id]/route.ts
      globals.css
      layout.tsx
      page.tsx
    lib/
      database.types.ts
      env.ts
      todo-service.ts
      todo-validation.ts
      supabase/server.ts
    types/
      todo.ts
  supabase/
    config.toml
    migrations/
      20260211090000_create_todos.sql
  .env.example
  README.md
```

## Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop (required by Supabase local)
- Supabase CLI

Install Supabase CLI (macOS Homebrew):

```bash
brew install supabase/tap/supabase
```

Other install methods:
- https://supabase.com/docs/guides/cli/getting-started

## 1. Install App Dependencies

```bash
cd todo-next-supabase
npm install
```

## 2. Start Local Supabase

From the project root (`todo-next-supabase`):

```bash
supabase start
```

This starts local API, Postgres, Studio, and supporting services.

## 3. Apply Database Schema

Apply the SQL migration:

```bash
supabase db reset
```

This runs all files in `supabase/migrations` on your local database.

## 4. Configure Environment Variables

Copy the example env file:

```bash
cp .env.example .env.local
```

Get the current local values from:

```bash
supabase status
```

Then set in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-local-anon-key-from-supabase-status>
```

## 5. Run the App

```bash
npm run dev
```

Open http://localhost:3000.

## API Contract

### `GET /api/todos`

- 200: `{ "data": Todo[] }`

### `POST /api/todos`

Body:

```json
{ "title": "Buy groceries" }
```

- 201: `{ "data": Todo }`
- 400: validation error

### `PATCH /api/todos/:id`

Body (one or both fields):

```json
{ "title": "Updated", "completed": true }
```

- 200: `{ "data": Todo }`
- 400: validation error
- 404: todo not found

### `DELETE /api/todos/:id`

- 204: no content

## Production Notes

- Current migration includes an anonymous CRUD policy for local/dev convenience.
- For real production, integrate Supabase Auth and tighten RLS policies by user ID ownership.
- Keep the anonymous key in public env only if policy scope is intentionally limited.
- Consider using server-side auth helpers (`@supabase/ssr`) if you add session-based user flows.

## Useful Commands

```bash
npm run lint
npm run typecheck
npm run build
```
