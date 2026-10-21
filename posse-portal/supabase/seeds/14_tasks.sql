--
-- タスク。notice_id は 10_notices.sql。due_at は本文の期限と一致。
--
insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values
    (1, 3, '今週の横もくの参加可能日時を入力する', '予定入力フォームから参加可能な日時を入力してください。', '2026-09-08 23:59:00+09', 'https://example.com/yokomoku/yotei', true),
    (2, 5, '横もくの振り返りを回答する', '振り返りフォームから回答してください（参加者対象・欠席者は不要）。', '2026-09-12 23:59:00+09', 'https://example.com/yokomoku/furikaeri', false),
    (3, 6, '今週の横もくの参加可能日時を入力する', '予定入力フォームから参加可能な日時を入力してください。', '2026-10-08 23:59:00+09', 'https://example.com/yokomoku/yotei', true),
    (4, 8, '横もくの振り返りを回答する', '振り返りフォームから回答してください（参加者対象・欠席者は不要）。', '2026-10-21 23:59:00+09', 'https://example.com/yokomoku/furikaeri', false),
    (5, 13, 'POSSEフェスの出欠を回答する', '出欠フォームから回答してください（未定も可）。', '2026-09-30 23:59:00+09', 'https://example.com/posse-fes/attendance', true),
    (6, 14, 'POSSEフェスの動画制作メンバーに応募する', '6期生・7期生で希望する人が対象。', '2026-09-30 23:59:00+09', 'https://example.com/posse-fes/movie-staff', false),
    (7, 15, 'オープニング動画のアンケートに回答する', 'アンケートに回答してください。', '2026-10-12 23:59:00+09', 'https://example.com/posse-fes/opening-survey', true),
    (8, 15, '「あなたにとってPOSSEとは？」の動画を提出する', 'テーマ動画をフォームの該当欄から提出してください。', '2026-10-15 23:59:00+09', 'https://example.com/posse-fes/closing-movie', true),
    (9, 15, 'POSSEライフが伝わる自由動画を提出する', '自由動画をフォームの自由欄から提出してください（任意）。', '2026-10-15 23:59:00+09', 'https://example.com/posse-fes/closing-movie', false),
    (10, 19, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/1/kansou', false),
    (11, 21, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/1/furikaeri', true),
    (12, 23, '初回MUの確認フォームに回答する', 'スライド確認後、確認フォームに回答（必須）。', '2026-10-11 23:59:00+09', 'https://example.com/mu/1/kakunin', true),
    (13, 24, '今週のMUの振り返りを提出する', 'MU終了後に振り返りフォームから提出（必須）。', '2026-10-21 23:59:00+09', 'https://example.com/mu/1/kouki-furikaeri', true),
    (14, 25, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/2/kansou', false),
    (15, 27, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/2/furikaeri', true),
    (16, 29, '初回MUの確認フォームに回答する', 'スライド確認後、確認フォームに回答（必須）。', '2026-10-11 23:59:00+09', 'https://example.com/mu/2/kakunin', true),
    (17, 30, '今週のMUの振り返りを提出する', 'MU終了後に振り返りフォームから提出（必須）。', '2026-10-21 23:59:00+09', 'https://example.com/mu/2/kouki-furikaeri', true),
    (18, 31, '先輩LT・交流会の感想を回答する', '感想フォームから回答（任意）。', '2026-09-08 23:59:00+09', 'https://example.com/mu/3/kansou', false),
    (19, 33, 'ワークショップの振り返りを提出する', '振り返りフォームから提出（必須）。', '2026-09-29 23:59:00+09', 'https://example.com/mu/3/furikaeri', true),
    (20, 35, '初回MUの確認フォームに回答する', 'スライド確認後、確認フォームに回答（必須）。', '2026-10-11 23:59:00+09', 'https://example.com/mu/3/kakunin', true),
    (21, 36, '今週のMUの振り返りを提出する', 'MU終了後に振り返りフォームから提出（必須）。', '2026-10-21 23:59:00+09', 'https://example.com/mu/3/kouki-furikaeri', true);

select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));
