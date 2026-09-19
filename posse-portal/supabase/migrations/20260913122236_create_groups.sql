create table public.groups (
    id integer generated always as identity primary key,
    name text not null,
    archived boolean not null default false,
    folder_id integer references public.folders(id),
    created_by uuid references public.profiles(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.groups enable row level security;
