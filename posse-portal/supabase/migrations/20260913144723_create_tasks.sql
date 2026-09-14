create table public.tasks (
    id integer generated always as identity primary key,
    notice_id integer not null references public.notices(id) on delete cascade,
    title text not null,
    due_at timestamptz not null,
    form_url text,
    is_required boolean not null default true
);

alter table public.tasks enable row level security;
