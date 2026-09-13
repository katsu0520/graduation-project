create table public.notices (
    id integer generated always as identity primary key,
    title text not null,
    body text,
    show_in_group boolean not null default true,
    group_id integer not null references public.groups(id),
    author_id uuid not null references public.profiles(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.notices enable row level security;
