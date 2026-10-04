--
-- folder_id は 07_folders.sql の id に対応
--  1 本部から        8 熱中       12 MU
--  3 ターム別        9 結束       13 就活
--  4 ハッカソン関係  10 2025      11 2026
--  5 POSSE①  6 POSSE②  7 POSSE③
--
insert into public.groups (id, name, folder_id, archived) values
    (1,  'POSSE全体へのお知らせ',          1,  false),
    (2,  '熱中タームへのお知らせ',          8,  false),
    (3,  '横もく',                       8,  false),
    (4,  'POSSE①へのお知らせ',             8,  false),
    (5,  'POSSE②へのお知らせ',             8,  false),
    (6,  'POSSE③へのお知らせ',             8,  false),
    (7,  'MU①',                            12, false),
    (8,  'MU②',                            12, false),
    (9,  'MU③',                            12, false),
    (10, 'プロダクトビジネスカリキュラム', 9,  false),
    (11, '卒制',                           9,  false),
    (12, '新人ハッカソン2025',             10, true),
    (13, '夏ハッカソン2025',               10, true),
    (14, '秋ハッカソン2025',               10, true),
    (15, 'チーム開発',                     10, true),
    (16, '夏ハッカソン2026',               11, false),
    (17, 'ハッカソン運営からのお知らせ',   11, false),
    (18, 'サバリからのお知らせ①',          5,  false),
    (19, '夏のDX',                         5,  false),
    (20, 'かだサポ',                       5,  false),
    (21, 'サバリからのお知らせ②',          6,  false),
    (22, '夏のDX',                         6,  false),
    (23, 'かだサポ',                       6,  false),
    (24, 'サバリからのお知らせ③',          7,  false),
    (25, '夏のDX',                         7,  false),
    (26, 'かだサポ',                       7,  false),
    (27, '結束サバリ',                     9,  false),
    (28, '結束 夏のVacation',              9,  false),
    (29, 'POSSEフェス',                    1,  false),
    (30, 'POSSE就活',                      13, false);

select setval(pg_get_serial_sequence('public.groups', 'id'), (select max(id) from public.groups));
