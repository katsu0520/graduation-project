create type public.membership_status as enum ('active', 'on_leave', 'withdrawn','graduated');

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    name text not null,
    period_id numeric(3,1) not null references public.periods(period_number),
    class_room_id integer not null references public.class_rooms(id),
    membership_status public.membership_status not null default 'active',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
