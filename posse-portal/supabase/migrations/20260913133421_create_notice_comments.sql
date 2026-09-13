create table public.notice_comments (
    id integer generated always as identity primary key,
    notice_id integer not null references public.notices(id) on delete cascade,
    author_id uuid not null references public.profiles(id),
    body text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.notice_comments enable row level security;
