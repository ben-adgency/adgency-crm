# Adgency CRM

A lightweight ClickUp-style CRM / task-management tool for the agency, built
around **weekly sprints**. Creative strategists set up tasks inside **client
folders**; scheduling a task into a **calendar week** surfaces it on a shared
**Design Board**, which can be filtered down into **personal views** per team
member.

## Concepts

- **Client folder** — a workspace per client where strategists create upcoming
  tasks.
- **Task** — a unit of work with: title, type, status, assignee (designer),
  reporter ("report to"), due date, calendar week, and links for briefing /
  Figma / upload. Tasks can have subtasks.
- **Calendar week** — the central scheduling unit. A task's `weekStart` (the
  Monday of its week) decides which week's board it appears on. No week =
  backlog / unscheduled.
- **Design Board** (`/board`) — all tasks for a given week as status columns
  (Backlog → To Do → In Progress → In Review → Done). Switch weeks, and filter
  to one person for a **personal view** (great for designers).
- **Team** (`/team`) — strategists, designers and admins who own/report tasks.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Prisma 7** ORM over **PostgreSQL** (driver adapter `@prisma/adapter-pg`)
- Data mutations via **server actions** (`src/lib/actions.ts`)

Designed to deploy on **Vercel** with a **Supabase** Postgres database.

## Local development

Requires Node 20+ and a Postgres database.

```bash
npm install
cp .env.example .env        # point DATABASE_URL at your Postgres
npm run db:migrate          # create the schema
npm run db:seed             # optional: demo clients/members/tasks
npm run dev                 # http://localhost:3000
```

### Useful scripts

| Script               | Purpose                              |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start the dev server                 |
| `npm run build`      | `prisma generate` + production build |
| `npm run db:migrate` | Create/apply a migration             |
| `npm run db:reset`   | Drop, re-migrate and re-seed         |
| `npm run db:seed`    | Seed demo data                       |
| `npm run db:studio`  | Prisma Studio (DB browser)           |

## Deploying (Vercel + Supabase)

1. Create a Supabase project; copy the Postgres connection string
   (Project Settings → Database). Use the **pooled** (port 6543) URL.
2. Apply the schema to Supabase once:
   `DATABASE_URL="<supabase-url>" npx prisma migrate deploy`
3. In Vercel, set the `DATABASE_URL` env var and deploy. `npm run build` runs
   `prisma generate` automatically.

## Data model

See `prisma/schema.prisma`. Core models: `Member`, `Client`, `Task`
(self-relation for subtasks).

## Roadmap / next steps

- **Auth**: add Supabase Auth so the team logs in securely; map the logged-in
  user to a `Member` so "personal view" defaults to *me*. (MVP intentionally
  ships without a login wall.)
- Drag-and-drop between status columns and across weeks.
- File uploads (Supabase Storage) instead of just upload links.
- Subtask UI on the task dialog.
- Filtering by client/type on the board.
