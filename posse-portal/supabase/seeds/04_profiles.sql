-- =============================================================
-- Seed: profiles
--
-- profiles.id は auth.users(id) を参照する uuid。
--   → 先に auth.users に固定 UUID のテストユーザーを作成し、その UUID を使う。
--     固定 UUID: 00000000-0000-0000-0000-00000000000N (N = 1..8)
--
--   period_id     = 期生 × 2（periods と同じエンコード）
--   class_room_id = 組
--   membership_status / created_at / updated_at は default に任せる。
-- =============================================================

-- profiles が参照するテストユーザー
insert into auth.users (id, email, aud, role)
values
    ('00000000-0000-0000-0000-000000000001', 'user1@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000002', 'user2@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000003', 'user3@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000004', 'user4@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000005', 'user5@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000006', 'user6@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000007', 'user7@example.com', 'authenticated', 'authenticated'),
    ('00000000-0000-0000-0000-000000000008', 'user8@example.com', 'authenticated', 'authenticated')
on conflict (id) do nothing;

insert into public.profiles (id, name, period_id, class_room_id) values
    ('00000000-0000-0000-0000-000000000001', '佐藤 葵',   14, 1),  -- 期生 7,   1組
    ('00000000-0000-0000-0000-000000000002', '鈴木 悠真', 12, 1),  -- 期生 6,   1組
    ('00000000-0000-0000-0000-000000000003', '高橋 美咲', 12, 2),  -- 期生 6,   2組
    ('00000000-0000-0000-0000-000000000004', '田中 蓮',    8, 2),  -- 期生 4,   2組
    ('00000000-0000-0000-0000-000000000005', '伊藤 結衣', 15, 3),  -- 期生 7.5, 3組
    ('00000000-0000-0000-0000-000000000006', '渡辺 陽太', 13, 2),  -- 期生 6.5, 2組
    ('00000000-0000-0000-0000-000000000007', '小林 凛',   10, 3),  -- 期生 5,   3組
    ('00000000-0000-0000-0000-000000000008', '山本 湊',    9, 1)   -- 期生 4.5, 1組
on conflict (id) do nothing;
