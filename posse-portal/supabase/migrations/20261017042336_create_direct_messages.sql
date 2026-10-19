create table public.direct_messages  (
    notice_id integer primary key references public.notices(id) on delete cascade,
    recipient_id uuid not null references public.profiles(id) on delete cascade
);

alter table public.direct_messages enable row level security;
