--
-- 1 本部から
-- ├─ 13 就活
-- ├─ 3 ターム別
-- │  ├─ 8 熱中 ─ 12 MU
-- │  └─ 9 結束
-- └─ 4 ハッカソン関係
--    ├─ 10 2025
--    └─ 11 2026
-- 2 サバリから
-- ├─ 5 POSSE①（class 1）
-- ├─ 6 POSSE②（class 2）
-- └─ 7 POSSE③（class 3）
--
insert into public.folders (id, name, parent_id, class_room_id) values
    (1,  '本部から',        null, null),
    (2,  'サバリから',      null, null),
    (3,  'ターム別',        1,    null),
    (4,  'ハッカソン関係',   1,    null),
    (5,  'POSSE①',        2,    1),
    (6,  'POSSE②',        2,    2),
    (7,  'POSSE③',        2,    3),
    (8,  '熱中',           3,    null),
    (9,  '結束',           3,    null),
    (10, '2025',          4,    null),
    (11, '2026',          4,    null),
    (12, 'MU',            8,    null),
    (13, '就活',           1,    null);

select setval(pg_get_serial_sequence('public.folders', 'id'), (select max(id) from public.folders));
