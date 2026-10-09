--
-- notice_id は 10_notices.sql の id に対応
--  1 POSSEフェス開催のお知らせ            4 今週の横もくを入力してください
--  5 今週のMU①について                   11 プロダクトビジネスカリキュラム 次回課題について
-- 12 卒業制作 中間レビューについて        13 今週のサバミについて
-- 16 夏ハッカソン運営MTGについて          18 結束 夏のVacationのお知らせ
--
insert into public.tasks (id, notice_id, title, due_at, form_url, is_required) values
    (1, 1,  'POSSEフェスの出欠を回答する',                    '2026-09-18 23:59:00+09', 'https://example.com/forms/posse-fes',      true),
    (2, 4,  '今週の横もくを入力する',                         '2026-09-17 18:00:00+09', 'https://example.com/forms/yokomoku',       false),
    (3, 5,  'MU①の事前課題を確認する',                        '2026-10-01 12:00:00+09', null,                                       false),
    (4, 11, 'プロダクトビジネスカリキュラムの課題を提出する', '2026-09-01 23:59:00+09', 'https://example.com/forms/pbc-assignment', true),
    (5, 12, '卒業制作の中間レビュー資料を準備する',           '2026-10-20 23:59:00+09', null,                                       true),
    (6, 13, 'サバミに参加する',                               '2026-09-19 19:00:00+09', null,                                       false),
    (7, 16, '夏ハッカソン運営MTGの出欠を回答する',            '2026-09-05 23:59:00+09', 'https://example.com/forms/hackathon-mtg',  true),
    (8, 18, '結束 夏のVacationの参加希望を回答する',          '2026-08-10 23:59:00+09', 'https://example.com/forms/kessoku-vacation', false);

select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));
