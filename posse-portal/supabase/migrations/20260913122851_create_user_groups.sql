create table public.user_groups (
    user_id uuid references public.profiles(id) on delete cascade,
    group_id integer references public.groups(id) on delete cascade,
    can_post boolean not null default false,
    primary key (user_id, group_id)
);

alter table public.user_groups enable row level security;
