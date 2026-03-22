create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'task_status') then
    create type task_status as enum ('not_started', 'in_progress', 'done');
  else
    begin
      alter type task_status add value if not exists 'not_started';
    exception
      when duplicate_object then null;
    end;
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'task_priority') then
    create type task_priority as enum ('p0', 'p1', 'p2', 'p3');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'project_status') then
    create type project_status as enum ('active', 'on_hold', 'done');
  end if;
end
$$;

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  name text not null,
  description text,
  status project_status not null default 'active',
  start_date date,
  target_end_date date,
  project_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  project_id uuid null references projects(id) on delete set null,
  title text not null,
  notes text,
  status task_status not null default 'not_started',
  priority task_priority,
  due_date date,
  completed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  title text not null,
  description text,
  date date not null default current_date,
  project_id uuid null references projects(id) on delete set null,
  task_id uuid null references tasks(id) on delete set null,
  category text not null default 'general',
  impact text,
  outcome text,
  evidence_links text[] not null default '{}',
  tags text[] not null default '{}',
  review_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists app_settings (
  key text primary key,
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

alter table wins add column if not exists category text not null default 'general';
alter table wins add column if not exists impact text;
alter table wins add column if not exists outcome text;
alter table wins add column if not exists evidence_links text[] not null default '{}';
alter table wins add column if not exists tags text[] not null default '{}';
alter table wins add column if not exists review_summary text;
alter table projects add column if not exists project_notes text;

do $$
begin
  if to_regclass('public.tasks') is not null then
    if not exists (select 1 from pg_type where typname = 'task_status_next') then
      create type task_status_next as enum ('not_started', 'in_progress', 'done');
    end if;

    alter table tasks
    alter column status drop default;

    alter table tasks
    alter column status type task_status_next
    using (
      case
        when status::text in ('backlog', 'blocked', 'not_started') then 'not_started'::task_status_next
        when status::text = 'in_progress' then 'in_progress'::task_status_next
        when status::text = 'done' then 'done'::task_status_next
      end
    );

    drop type task_status;
    alter type task_status_next rename to task_status;

    alter table tasks
    alter column status set default 'not_started';
  end if;
end
$$;

drop trigger if exists projects_set_updated_at on projects;
create trigger projects_set_updated_at
before update on projects
for each row
execute function set_updated_at();

drop trigger if exists tasks_set_updated_at on tasks;
create trigger tasks_set_updated_at
before update on tasks
for each row
execute function set_updated_at();

drop trigger if exists wins_set_updated_at on wins;
create trigger wins_set_updated_at
before update on wins
for each row
execute function set_updated_at();

drop trigger if exists app_settings_set_updated_at on app_settings;
create trigger app_settings_set_updated_at
before update on app_settings
for each row
execute function set_updated_at();

create index if not exists idx_tasks_due_date on tasks (due_date);
create index if not exists idx_tasks_status on tasks (status);
create index if not exists idx_tasks_project_id on tasks (project_id);
create index if not exists idx_wins_date on wins (date);
create index if not exists idx_wins_project_id on wins (project_id);
create index if not exists idx_wins_task_id on wins (task_id);
create index if not exists idx_wins_category on wins (category);
create index if not exists idx_projects_status on projects (status);
