create table public.task_submissions (
    task_id integer not null references public.tasks(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    submitted_at timestamptz not null default now(),
    primary key (task_id, user_id)
);

alter table public.task_submissions enable row level security;
