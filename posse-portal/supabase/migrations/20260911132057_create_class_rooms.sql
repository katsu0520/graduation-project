create table public.class_rooms (
    id integer primary key,
    name text not null
);

alter table public.class_rooms enable row level security;
