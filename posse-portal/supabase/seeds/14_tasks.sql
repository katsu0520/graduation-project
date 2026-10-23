--
-- タスク。notice_id は 10_notices.sql。due_at は本文の期限と一致。
--
insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values
    (1, 2, 'week1-week4 参加コマ申請フォームを提出する', 'week1-week4までの参加するコマを、参加コマ申請フォームから提出してください。', '2026-09-30 23:59:00+09', 'https://forms.gle/wCRtp7rAtqt3WoDF8', true),
    (2, 7, 'week5-week8 参加コマ申請フォームを提出する', 'week5-week8までの参加するコマを、参加コマ申請フォームから提出してください。', '2026-11-27 23:59:00+09', 'https://forms.gle/M2dCtJQ6bBAsVaVp7', true),
    (5, 12, 'POSSEフェスの出欠を回答する', '出欠にかかわらず全員、出欠フォームから回答してください。', '2026-09-24 23:59:00+09', 'https://docs.google.com/forms/d/e/1FAIpQLSc5oNgQ36A_EyzPxNPTzW1AHRJ-0i9krCxR8kuC3c5GOOqPIQ/viewform?usp=dialog', true),
    (6, 13, 'POSSEフェスの動画制作メンバーに応募する', '6・7期生でオープニング/クロージング動画の制作に挑戦したい人が対象（任意）。', '2026-09-14 23:59:00+09', 'https://forms.gle/ZzqmNHcUZbc2TsVf7', false),
    (7, 14, 'オープニング動画のアンケートに回答する', 'オープニング動画のアンケートに回答してください（約1〜2分）。', '2026-10-12 23:59:00+09', 'https://forms.gle/hnGnxuE35fCzZ4bM7', true),
    (8, 14, '「あなたにとってPOSSEとは？」の動画を提出する', 'クロージング動画のテーマ動画をフォームから提出してください。', '2026-10-15 23:59:00+09', 'https://forms.gle/jUpQmi6cZmt8Zg548', true),
    (9, 14, 'POSSEライフが伝わる自由動画を提出する', 'クロージング動画の自由動画をフォームから提出してください（任意）。', '2026-10-15 23:59:00+09', 'https://forms.gle/jUpQmi6cZmt8Zg548', false),
    (10, 16, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/1/kansou', false),
    (11, 18, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/1/furikaeri', true),
    (12, 20, '講演会の感想フォームに回答する', '第2回MU（講演会）の感想を、感想フォームから回答してください（必須）。', '2026-10-15 23:59:00+09', 'https://example.com/mu/1/kansou', true),
    (13, 22, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/2/kansou', false),
    (14, 24, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/2/furikaeri', true),
    (15, 26, '講演会の感想フォームに回答する', '第2回MU（講演会）の感想を、感想フォームから回答してください（必須）。', '2026-10-15 23:59:00+09', 'https://example.com/mu/2/kansou', true),
    (16, 28, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/3/kansou', false),
    (17, 30, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/3/furikaeri', true),
    (18, 32, '講演会の感想フォームに回答する', '第2回MU（講演会）の感想を、感想フォームから回答してください（必須）。', '2026-10-15 23:59:00+09', 'https://example.com/mu/3/kansou', true),
    (19, 55, '冬のDXの参加可否を回答する', '冬のDXの参加可否を、参加可否フォームから回答してください（参加・不参加どちらでも回答）。', '2026-10-24 23:59:00+09', 'https://example.com/winter-dx/1/attendance', true),
    (20, 56, '冬のDXの参加可否を回答する', '冬のDXの参加可否を、参加可否フォームから回答してください（参加・不参加どちらでも回答）。', '2026-10-24 23:59:00+09', 'https://example.com/winter-dx/2/attendance', true),
    (21, 57, '冬のDXの参加可否を回答する', '冬のDXの参加可否を、参加可否フォームから回答してください（参加・不参加どちらでも回答）。', '2026-10-24 23:59:00+09', 'https://example.com/winter-dx/3/attendance', true),
    (22, 66, '約束ごと確認フォームに回答する', '自POSSEの約束ごと確認フォームに回答・送信してください。', '2026-10-08 23:59:00+09', 'https://forms.gle/LVSrwALEwEShuFWD9', true),
    (23, 67, '約束ごと確認フォームに回答する', '自POSSEの約束ごと確認フォームに回答・送信してください。', '2026-10-08 23:59:00+09', 'https://forms.gle/LVSrwALEwEShuFWD9', true),
    (24, 68, '約束ごと確認フォームに回答する', '自POSSEの約束ごと確認フォームに回答・送信してください。', '2026-10-08 23:59:00+09', 'https://forms.gle/LVSrwALEwEShuFWD9', true);

select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));
