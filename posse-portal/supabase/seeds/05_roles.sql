-- グローバルロールは「サバリ」「本部」の2種類。
-- （旧「夏ハッカソン運営2026」ロールは廃止。運営担当は各グループの can_post=true で表現する）
insert into public.roles (id, name) values
    (1, 'サバリ'),
    (2, '本部');

select setval(pg_get_serial_sequence('public.roles', 'id'), (select max(id) from public.roles));
