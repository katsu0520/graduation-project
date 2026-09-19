create table public.roles (
    id integer generated always as identity primary key,
    key text not null unique,
    name text not null
);

alter table public.roles enable row level security;
