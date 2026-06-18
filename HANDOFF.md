# Adgency CRM — Handoff & Plan

> Read this first. It tells you what exists, how it's built, the conventions to
> follow, and what to build next. Written for a fresh Claude Code session
> continuing this project.

## 1. What this is

A ClickUp-style CRM / task manager for the agency, organized around **weekly
sprints**. Mental model:

> Creative strategist creates a task inside a **client folder** → schedules it
> into a **calendar week** → it appears on the shared **Design Board** for that
> week → **personal-view** filters narrow the board to one person (key for
> designers seeing their own workload).

The **calendar week** is the spine that connects client folders to the sprint
board.

## 2. Current state (already built & working)

Branch: `claude/magical-einstein-rllgac`. No PR opened. Builds clean, runs
against Postgres, seeded demo data verified end-to-end.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 ·
Prisma 7 over PostgreSQL (`@prisma/adapter-pg`) · mutations via **server
actions**. Target deploy: **Vercel + Supabase**.

**Data model** (`prisma/schema.prisma`):
- `Member` — name, email, `role` (ADMIN/STRATEGIST/DESIGNER), color, active
- `Client` — the client folder (name, color, archived)
- `Task` — title, description, `type` (DESIGN/COPY/VIDEO/OTHER),
  `status` (BACKLOG/TODO/IN_PROGRESS/IN_REVIEW/DONE), `clientId`,
  `assigneeId` (designer), `reporterId` (report-to), `dueDate`,
  `weekStart` (Monday of the scheduled week; null = backlog),
  `briefingUrl`, `figmaUrl`, `uploadUrl`, `parentId` (self-relation for
  subtasks), `position`

**Pages** (`src/app/`):
- `/board` — Design Board: status columns for a week, week switcher
  (prev/next/this week via `?week=YYYY-MM-DD`), personal-view filter
  (`?assignee=<id>`). Quick status change per card.
- `/clients` + `/clients/[id]` — folder list and a per-folder task table with
  all columns (assignee, status, report-to, due, calendar week, links).
- `/team` — manage members.
- `/` redirects to `/board`.

## 3. Project conventions (follow these)

- **`AGENTS.md` is real:** this is Next.js 16 with breaking changes vs. older
  versions. Before writing Next-specific code, read the relevant guide under
  `node_modules/next/dist/docs/`. `params` and `searchParams` are **Promises**
  — `await` them.
- **Prisma 7 specifics:**
  - Generated client lives in `src/generated/prisma` (gitignored; `prisma
    generate` runs in `postinstall` and `build`). Import enums from
    `@/generated/prisma/enums`.
  - No `url` in `schema.prisma`'s datasource; the connection is provided at
    runtime via the **pg driver adapter** (see `src/lib/prisma.ts`) and to the
    CLI via `prisma.config.ts` (loads `.env`).
- **Data fetching:** server components query `prisma` directly. Pages that read
  the DB use `export const dynamic = "force-dynamic"` (or are dynamic via
  params/searchParams) so data is always fresh.
- **Mutations:** all writes go through server actions in `src/lib/actions.ts`,
  which call `revalidatePath("/", "layout")`. Dialog components
  (`*Dialog.tsx`) are client components that call these actions and close on
  success.
- **Week math:** all in `src/lib/week.ts` — a "week" is identified by its UTC
  Monday. Use `startOfWeek`, `weekParam`, `parseWeekParam`, `weekLabel`, etc.
- **Shared types:** `src/lib/types.ts` (`TaskWithRelations`, `taskInclude`).
  Status/type/role labels & colors in `src/lib/constants.ts`.
- **Styling:** Tailwind utility classes, light theme, indigo accent. Small
  presentational helpers in `src/components/ui.tsx`
  (`MemberAvatar`, `StatusBadge`, `DueDate`, `LinkChip`).

## 4. Local setup

```bash
npm install
cp .env.example .env          # set DATABASE_URL (local Postgres or Supabase)
npm run db:migrate            # apply schema
npm run db:seed               # demo data (optional)
npm run dev                   # http://localhost:3000
```
Scripts: `db:migrate`, `db:reset`, `db:seed`, `db:studio`, `build`, `dev`.

## 5. Roadmap (suggested order)

**Milestone 1 — Auth (highest priority).** User said login is required and
"must be safe"; MVP shipped without it intentionally. Add **Supabase Auth**
(email/password or Google). Gate the app, map the logged-in user to a `Member`,
and default the Design Board personal view to "me". Add a `userId`/auth link on
`Member`. Add middleware for protected routes. Roles already exist
(ADMIN/STRATEGIST/DESIGNER) — enforce permissions (e.g. only strategists/admins
create tasks).

**Milestone 2 — Subtasks UI.** Model already supports `parentId`. Decide
display: nested under parent vs. their own board cards. User referenced "all
subtasks" on the design dashboard — likely wants them visible on the board. Add
subtask create/list inside the task dialog and a count badge on cards.

**Milestone 3 — Board UX.** Drag-and-drop between status columns and across
weeks (e.g. `@dnd-kit`). Reorder via the existing `position` field. Add board
filters by client and type.

**Milestone 4 — Files & briefings.** Replace upload *links* with real uploads
via **Supabase Storage**. Optionally render Figma embeds.

**Milestone 5 — Polish.** Notifications/assignee reminders, activity log,
overdue highlighting across views, a true "My Week" landing page per user,
archiving, search.

## 6. Open questions for the user

- Auth method: email/password, Google, or both? (Supabase supports all.)
- Subtasks: nested under parent, or first-class cards on the board?
- Should "report-to" drive anything (notifications/approvals), or is it just a
  field for now?
- Statuses/types above are assumed — confirm they match the real ClickUp setup
  (a screenshot of the current columns would lock this down).

## 7. Files map (quick reference)

```
prisma/schema.prisma         data model
prisma/seed.ts               demo data
src/lib/prisma.ts            Prisma client + pg adapter
src/lib/actions.ts           server actions (all writes)
src/lib/week.ts              calendar-week helpers
src/lib/types.ts             shared task types / include
src/lib/constants.ts         status/type/role meta
src/components/Sidebar.tsx   nav + client list
src/components/TaskDialog.tsx        create/edit task
src/components/TaskCard.tsx          board card
src/components/StatusSelect.tsx      quick status change
src/components/ClientDialog.tsx      create/edit client
src/components/MemberDialog.tsx      create/edit member
src/components/ui.tsx                avatar/badge/date/link chips
src/app/board/page.tsx               Design Board
src/app/clients/page.tsx             folder list
src/app/clients/[id]/page.tsx        folder task table
src/app/team/page.tsx                team management
```
