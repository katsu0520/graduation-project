create table public.notice_comment_reads (
    notice_id integer not null references public.notices(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    seen_at timestamptz not null default now(),
    primary key (notice_id, user_id)
);

alter table public.notice_comment_reads enable row level security;
