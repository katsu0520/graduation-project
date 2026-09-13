create table public.notice_attachments (
    id integer generated always as identity primary key,
    notice_id integer not null references public.notices(id) on delete cascade,
    path text not null,
    file_name text not null,
    mime_type text not null
);

alter table public.notice_attachments enable row level security;
