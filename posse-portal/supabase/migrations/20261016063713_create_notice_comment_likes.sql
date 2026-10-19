create table public.notice_comment_likes (
    comment_id integer not null references public.notice_comments(id) on delete cascade,
    user_id uuid not null references public.profiles(id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (comment_id, user_id)
);

alter table public.notice_comment_likes enable row level security;
