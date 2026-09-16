-- =============================================================
-- Seed: user_groups
--
-- period / class / role の条件でユーザーを group に所属させる。
-- user_groups は複合PK (user_id, group_id) のため on conflict do nothing で
-- 重複を回避する（本部×夏ハッカソン運営など複数条件に合致しても破綻しない）。
--
-- period_id エンコード（profiles）:
--   熱中: period 6/6.5/7/7.5   -> period_id 12/13/14/15
--   結束: period 4/4.5/5/5.5   -> period_id  8/ 9/10/11
--
-- class_room_id: 1=POSSE① / 2=POSSE② / 3=POSSE③
--
-- group 特定はサブクエリ（folder 経由）で行う。
--
-- 依存: profiles(04) / user_roles(05) / groups(07) が先に投入されていること。
-- =============================================================

-- 参照ヘルパー用: 本部からルート配下の group を name で特定する関数的サブクエリは
-- 直接書けないため、各ルールで JOIN を組む。

-- -------------------------------------------------------------
-- 1. 全ユーザー -> POSSE全体へのお知らせ
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
cross join (
    select g.id
    from public.groups g
    join public.folders f on f.id = g.folder_id and f.name = '本部から' and f.parent_id is null
    where g.name = 'POSSE全体へのお知らせ'
) g
on conflict (user_id, group_id) do nothing;

-- -------------------------------------------------------------
-- 2. 熱中 (period_id in 12,13,14,15): 熱中タームへのお知らせ / 横もく
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.groups g on g.name in ('熱中タームへのお知らせ', '横もく')
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where p.period_id in (12, 13, 14, 15)
on conflict (user_id, group_id) do nothing;

-- 2b. 熱中 かつ class 別: MU(class) / POSSE(class)へのお知らせ
--   class 1 -> MU① / POSSE①へのお知らせ
--   class 2 -> MU② / POSSE②へのお知らせ
--   class 3 -> MU③ / POSSE③へのお知らせ
-- MU 系（親 folder = MU）
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.groups g on g.name = case p.class_room_id when 1 then 'MU①' when 2 then 'MU②' when 3 then 'MU③' end
join public.folders f on f.id = g.folder_id and f.name = 'MU'
where p.period_id in (12, 13, 14, 15)
on conflict (user_id, group_id) do nothing;

-- POSSE(class)へのお知らせ（親 folder = 熱中）
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.groups g on g.name = case p.class_room_id when 1 then 'POSSE①へのお知らせ' when 2 then 'POSSE②へのお知らせ' when 3 then 'POSSE③へのお知らせ' end
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where p.period_id in (12, 13, 14, 15)
on conflict (user_id, group_id) do nothing;

-- -------------------------------------------------------------
-- 3. 結束 (period_id in 8,9,10,11): プロダクトビジネスカリキュラム / 卒制
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.groups g on g.name in ('プロダクトビジネスカリキュラム', '卒制')
join public.folders f on f.id = g.folder_id and f.name = '結束'
where p.period_id in (8, 9, 10, 11)
on conflict (user_id, group_id) do nothing;

-- -------------------------------------------------------------
-- 4. サーバントリーダー Role: サバリから配下（class別のお知らせ + 夏のDX + かだサポ）
--   class 1 -> POSSE① folder, class 2 -> POSSE② folder, class 3 -> POSSE③ folder
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.user_roles ur on ur.user_id = p.id
join public.roles ro on ro.id = ur.role_id and ro.key = 'servant_leader'
join public.folders posse on posse.class_room_id = p.class_room_id and posse.name in ('POSSE①','POSSE②','POSSE③')
join public.folders sabari on sabari.id = posse.parent_id and sabari.name = 'サバリから'
join public.groups g on g.folder_id = posse.id
  and g.name in ('サバリからのお知らせ①','サバリからのお知らせ②','サバリからのお知らせ③','夏のDX','かだサポ')
on conflict (user_id, group_id) do nothing;

-- -------------------------------------------------------------
-- 5. 本部 Role: 2025 アーカイブ group（4件）
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.user_roles ur on ur.user_id = p.id
join public.roles ro on ro.id = ur.role_id and ro.key = 'headquarters'
join public.groups g on g.name in ('新人ハッカソン2025','夏ハッカソン2025','秋ハッカソン2025','チーム開発')
join public.folders f on f.id = g.folder_id and f.name = '2025'
on conflict (user_id, group_id) do nothing;

-- -------------------------------------------------------------
-- 6. 夏ハッカソン運営2026 Role: 夏ハッカソン2026 / ハッカソン運営からのお知らせ
-- -------------------------------------------------------------
insert into public.user_groups (user_id, group_id)
select p.id, g.id
from public.profiles p
join public.user_roles ur on ur.user_id = p.id
join public.roles ro on ro.id = ur.role_id and ro.key = 'summer_hackathon_2026'
join public.groups g on g.name in ('夏ハッカソン2026','ハッカソン運営からのお知らせ')
join public.folders f on f.id = g.folder_id and f.name = '2026'
on conflict (user_id, group_id) do nothing;
