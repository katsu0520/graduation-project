create table public.folders (
    id integer generated always as identity primary key,
    name text not null,
    archived boolean not null default false,
    parent_id integer references public.folders(id),
    class_room_id integer references public.class_rooms(id)
);

alter table public.folders enable row level security;
