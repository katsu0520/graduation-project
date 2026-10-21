-- 自動生成: supabase/scripts/gen_seed_2026.py
-- 2026年度 フォルダ階層（親→子の順に登録）。
-- term は新規登録時の定例グループ自動参加の判定に使う。子フォルダは親の term を引き継ぐ扱いのため、ターム直下のフォルダにだけ設定する。
insert into public.folders (id, name, archived, parent_id, class_room_id, term) values
    (1, '2026', false, null, null, null),  -- root
    (2, 'POSSE全体', false, 1, null, null),  -- posse_zentai
    (3, '合宿', false, 2, null, null),  -- gasshuku
    (4, 'インターン募集', false, 2, null, null),  -- intern
    (5, '結束', false, 1, null, 'kessoku'),  -- kessoku
    (6, 'MU', false, 5, null, null),  -- kessoku_mu
    (7, 'イベント', false, 5, null, null),  -- kessoku_event
    (8, 'ph5.6', false, 5, null, null),  -- kessoku_ph56
    (9, 'ph7', false, 5, null, null),  -- kessoku_ph7
    (10, '結束サバリ', false, 5, null, null),  -- kessoku_sabari
    (11, '熱中', false, 1, null, 'necchu'),  -- necchu
    (12, 'POSSE共通', false, 11, null, null),  -- necchu_common
    (13, 'イベント', false, 12, null, null),  -- necchu_common_event
    (14, 'ハッカソン', false, 12, null, null),  -- necchu_hackathon
    (15, '新ハ7.0', true, 14, null, null),  -- act_niha70
    (16, '新ハ7.5', false, 14, null, null),  -- act_niha75
    (17, '夏ハ', false, 14, null, null),  -- act_natsuha
    (18, 'チー開', false, 14, null, null),  -- act_chikai
    (19, '①', true, 15, 1, null),  -- act_niha70_c1
    (20, '②', true, 15, 2, null),  -- act_niha70_c2
    (21, '③', true, 15, 3, null),  -- act_niha70_c3
    (22, '①', false, 16, 1, null),  -- act_niha75_c1
    (23, '②', false, 16, 2, null),  -- act_niha75_c2
    (24, '③', false, 16, 3, null),  -- act_niha75_c3
    (25, '①', false, 17, 1, null),  -- act_natsuha_c1
    (26, '②', false, 17, 2, null),  -- act_natsuha_c2
    (27, '③', false, 17, 3, null),  -- act_natsuha_c3
    (28, '①', false, 18, 1, null),  -- act_chikai_c1
    (29, '②', false, 18, 2, null),  -- act_chikai_c2
    (30, '③', false, 18, 3, null),  -- act_chikai_c3
    (31, '①', false, 11, 1, null),  -- necchu_c1
    (32, 'イベント', false, 31, 1, null),  -- necchu_c1_event
    (33, '②', false, 11, 2, null),  -- necchu_c2
    (34, 'イベント', false, 33, 2, null),  -- necchu_c2_event
    (35, '③', false, 11, 3, null),  -- necchu_c3
    (36, 'イベント', false, 35, 3, null),  -- necchu_c3_event
    (37, '熱中サバリ', false, 11, null, null),  -- necchu_sabari
    (38, '就活', false, 1, null, 'kessoku');  -- shukatsu

select setval(pg_get_serial_sequence('public.folders', 'id'), (select max(id) from public.folders));
