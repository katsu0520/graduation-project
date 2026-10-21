insert into public.roles (id, name) values
    (1, 'サバリ'),
    (2, '本部'),
    (3, '夏ハッカソン運営2026');

select setval(pg_get_serial_sequence('public.roles', 'id'), (select max(id) from public.roles));
