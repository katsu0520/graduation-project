create table public.user_roles (
    user_id uuid references public.profiles(id) on delete cascade,
    role_id integer references public.roles(id),
    primary key (user_id, role_id)
);

alter table public.user_roles enable row level security;
