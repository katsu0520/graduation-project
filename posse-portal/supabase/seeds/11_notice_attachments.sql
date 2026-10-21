--
-- notice_id は 10_notices.sql の id に対応
--  1 POSSEフェス開催のお知らせ
--  5 今週のMU①について
-- 17 夏ハッカソン2026 開催概要のお知らせ
-- 18 結束 夏のVacationのお知らせ
--
insert into public.notice_attachments (id, notice_id, path, file_name, mime_type) values
    (1, 1,  'notices/posse-fes/flyer_front.png',     'POSSEフェス2026_表.png',      'image/png'),
    (2, 1,  'notices/posse-fes/flyer_back.png',      'POSSEフェス2026_裏.png',      'image/png'),
    (3, 17, 'notices/hackathon-2026/banner.jpg',     '夏ハッカソン2026_バナー.jpg', 'image/jpeg'),
    (4, 5,  'notices/mu1/material_week.png',         'MU①_今週の資料.png',          'image/png'),
    (5, 18, 'notices/kessoku-vacation/schedule.png', '夏のVacation_日程.png',       'image/png'),
    (6, 18, 'notices/kessoku-vacation/plan.jpg',     '夏のVacation_企画書.jpg',     'image/jpeg');

select setval(pg_get_serial_sequence('public.notice_attachments', 'id'), (select max(id) from public.notice_attachments));
