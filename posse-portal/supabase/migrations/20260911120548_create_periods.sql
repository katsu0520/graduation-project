create type term as enum ('necchu', 'kessoku');

create table public.periods (
    period_number numeric(3,1) primary key,
    term public.term
);

alter table public.periods enable row level security;
