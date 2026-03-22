# PM Workload Manager Backend Foundation

## What Was Created

- `supabase/schema.sql`
  - Enables `pgcrypto`
  - Defines the `task_status`, `task_priority`, and `project_status` enums
  - Creates `projects`, `tasks`, and `wins`
  - Adds a shared `updated_at` trigger function
  - Adds `updated_at` triggers to all three tables
  - Adds the requested indexes for common backend queries

- `src/lib/supabaseAdmin.ts`
  - Server-only Supabase admin client
  - Reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
  - Throws a clear error when either variable is missing
  - Uses the service role key only in a server-only module

- `src/lib/dateRanges.ts`
  - Date helpers for `today`, `week`, and `month`
  - Uses Monday through Sunday week boundaries
  - Accepts `YYYY-MM-DD` reference dates
  - Returns stable date-only ISO strings using UTC calendar math

- `src/app/api/tasks/route.ts`
  - `POST /api/tasks` to create tasks
  - `GET /api/tasks?range=today|week|month&date=YYYY-MM-DD` to fetch tasks by range

- `src/app/api/tasks/[id]/route.ts`
  - `PATCH /api/tasks/[id]` to update task fields and manage `completed_at`

- `src/app/api/projects/route.ts`
  - `POST /api/projects` to create projects
  - `GET /api/projects` to list projects with computed progress

- `src/app/api/projects/[id]/route.ts`
  - `GET /api/projects/[id]` to fetch one project with tasks grouped by status
  - `PATCH /api/projects/[id]` to update project fields

- `src/app/api/wins/route.ts`
  - `POST /api/wins` to create wins
  - `GET /api/wins?range=today|week|month&date=YYYY-MM-DD` to fetch wins by range

- `src/app/api/wins/[id]/route.ts`
  - `PATCH /api/wins/[id]` to update win fields

- `scripts/smokeTest.ts`
  - Creates a project, tasks, and a win
  - Marks one task done
  - Fetches week tasks and week wins
  - Prints readable console output

## How To Run `schema.sql` In Supabase

1. Open your Supabase project.
2. Go to the SQL Editor.
3. Open [supabase/schema.sql](/Users/ogbeide/Documents/pm-workload-manager/supabase/schema.sql).
4. Copy the file contents into the SQL Editor.
5. Run the script once to create the enums, tables, triggers, and indexes.

## Backend Pieces Still Missing

- Frontend UI for calling the backend routes
- Authentication and per-user scoping
- Automated tests beyond the smoke test
- Deployment and operational documentation

## API Routes

- `POST /api/tasks`
- `GET /api/tasks?range=today|week|month&date=YYYY-MM-DD`
- `PATCH /api/tasks/[id]`
- `POST /api/projects`
- `GET /api/projects`
- `GET /api/projects/[id]`
- `PATCH /api/projects/[id]`
- `POST /api/wins`
- `GET /api/wins?range=today|week|month&date=YYYY-MM-DD`
- `PATCH /api/wins/[id]`

All routes return JSON in a consistent shape:

```json
{
  "success": true,
  "data": {}
}
```

or

```json
{
  "success": false,
  "error": "..."
}
```

## How To Run The Smoke Test

Run the script from the repo root:

```bash
npx tsx scripts/smokeTest.ts
```

The script uses the same server-side backend logic as the API layer, so it depends on:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- the schema from `supabase/schema.sql` already being applied in Supabase

## What Success Looks Like

- The script prints a created project ID
- The script prints two created task IDs
- One task is shown as `done`
- The script prints a created win ID
- The script prints the current week task list
- The script prints the current week win list
- The script ends with `Smoke test completed successfully.`

## Notes

- V1 remains auth-free because `user_id` is nullable on all three tables.
- The schema is auth-ready for a future iteration that scopes data per user.
- Frontend files were intentionally left unchanged in this step.
