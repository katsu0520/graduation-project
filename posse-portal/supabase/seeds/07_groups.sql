-- =============================================================
-- Seed: groups
--
-- 各 group を所属 folder に紐づける。folder は「folder名 + 親folder名」で一意特定する。
-- （POSSE①/②/③ のように子 group 名が重複するケースは、親 folder が異なるため区別される）
--
-- スキーマ:
--   groups(id identity, name, archived default false, folder_id -> folders(id),
--          created_by -> profiles(id) nullable, created_at/updated_at default now())
--
-- archived:
--   2025 folder 配下の 4 group のみ archived=true。それ以外は false。
--
-- 冪等性: (name, folder_id) がまだ無ければ挿入 (where not exists)。
-- created_by は seed では NULL（任意カラム）。
--
-- 依存: 06_folders.sql が先に投入されていること。
-- =============================================================

-- 汎用: 親folder名で特定した folder_id に group を作成するための共通パターンを
-- 各グループごとに記述する。

-- ---- 本部から直下 ----
-- POSSE全体へのお知らせ（親: 本部から）
insert into public.groups (name, folder_id, archived)
select 'POSSE全体へのお知らせ', f.id, false
from public.folders f
where f.name = '本部から' and f.parent_id is null
  and not exists (select 1 from public.groups g where g.name = 'POSSE全体へのお知らせ' and g.folder_id = f.id);

-- ---- 熱中 folder 直下 ----
insert into public.groups (name, folder_id, archived)
select v.name, f.id, false
from (values ('熱中タームへのお知らせ'), ('横もく'), ('POSSE①へのお知らせ'), ('POSSE②へのお知らせ'), ('POSSE③へのお知らせ')) as v(name)
join public.folders f on f.name = '熱中'
join public.folders p on p.id = f.parent_id and p.name = 'ターム別'
where not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);

-- ---- MU folder 直下 ----
insert into public.groups (name, folder_id, archived)
select v.name, f.id, false
from (values ('MU①'), ('MU②'), ('MU③')) as v(name)
join public.folders f on f.name = 'MU'
join public.folders p on p.id = f.parent_id and p.name = '熱中'
where not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);

-- ---- 結束 folder 直下 ----
insert into public.groups (name, folder_id, archived)
select v.name, f.id, false
from (values ('プロダクトビジネスカリキュラム'), ('卒制')) as v(name)
join public.folders f on f.name = '結束'
join public.folders p on p.id = f.parent_id and p.name = 'ターム別'
where not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);

-- ---- 2025 folder 直下（archived=true）----
insert into public.groups (name, folder_id, archived)
select v.name, f.id, true
from (values ('新人ハッカソン2025'), ('夏ハッカソン2025'), ('秋ハッカソン2025'), ('チーム開発')) as v(name)
join public.folders f on f.name = '2025'
join public.folders p on p.id = f.parent_id and p.name = 'ハッカソン関係'
where not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);

-- ---- 2026 folder 直下（archived=false）----
insert into public.groups (name, folder_id, archived)
select v.name, f.id, false
from (values ('夏ハッカソン2026'), ('ハッカソン運営からのお知らせ')) as v(name)
join public.folders f on f.name = '2026'
join public.folders p on p.id = f.parent_id and p.name = 'ハッカソン関係'
where not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);

-- ---- サバリから: POSSE①/②/③ folder 直下 ----
-- 各 POSSE folder に「サバリからのお知らせ(番号)」「夏のDX」「かだサポ」を作成。
-- POSSE folder は class_room_id (1/2/3) で区別する。
insert into public.groups (name, folder_id, archived)
select v.name, f.id, false
from (values
    ('サバリからのお知らせ①', 1),
    ('夏のDX',               1),
    ('かだサポ',             1),
    ('サバリからのお知らせ②', 2),
    ('夏のDX',               2),
    ('かだサポ',             2),
    ('サバリからのお知らせ③', 3),
    ('夏のDX',               3),
    ('かだサポ',             3)
) as v(name, class_room_id)
join public.folders f on f.class_room_id = v.class_room_id
join public.folders p on p.id = f.parent_id and p.name = 'サバリから'
where f.name in ('POSSE①','POSSE②','POSSE③')
  and not exists (select 1 from public.groups g where g.name = v.name and g.folder_id = f.id);
