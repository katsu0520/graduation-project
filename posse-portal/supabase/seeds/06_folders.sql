-- =============================================================
-- Seed: folders
--
-- 「一番下の階層のみ group、その上は folder」ルールに従い、
-- group を持つ / 中間階層となる folder を作成する。
--
-- スキーマ:
--   folders(id identity, name, archived default false, parent_id -> folders(id), class_room_id -> class_rooms(id) nullable)
--
-- 注意点:
--   - id は identity 自動採番のため明示しない。
--   - name に unique 制約が無く、同名 folder（POSSE① 等は無いが将来的な重複に配慮）が
--     存在し得るため、親 folder との組で一意に解決する。
--   - class_room_id は任意。POSSE①/②/③ folder には対応する class_room を紐づける。
--   - 冪等性: 各階層を「まだ無ければ挿入」(where not exists) で行い、重複実行に耐える。
--
-- 依存: class_rooms（02_class_rooms.sql）が先に投入されていること。
-- =============================================================

-- ---- レベル0: ルート folder ----
insert into public.folders (name, parent_id)
select v.name, null
from (values ('本部から'), ('サバリから')) as v(name)
where not exists (
    select 1 from public.folders f where f.name = v.name and f.parent_id is null
);

-- ---- レベル1 ----
-- 本部から配下: ターム別 / ハッカソン関係
insert into public.folders (name, parent_id)
select v.name, p.id
from (values ('ターム別'), ('ハッカソン関係')) as v(name)
join public.folders p on p.name = '本部から' and p.parent_id is null
where not exists (
    select 1 from public.folders f where f.name = v.name and f.parent_id = p.id
);

-- サバリから配下: POSSE① / POSSE② / POSSE③（class_room を紐付け）
insert into public.folders (name, parent_id, class_room_id)
select v.name, p.id, v.class_room_id
from (values ('POSSE①', 1), ('POSSE②', 2), ('POSSE③', 3)) as v(name, class_room_id)
join public.folders p on p.name = 'サバリから' and p.parent_id is null
where not exists (
    select 1 from public.folders f where f.name = v.name and f.parent_id = p.id
);

-- ---- レベル2 ----
-- ターム別配下: 熱中 / 結束
insert into public.folders (name, parent_id)
select v.name, p.id
from (values ('熱中'), ('結束')) as v(name)
join public.folders p on p.name = 'ターム別'
join public.folders gp on gp.id = p.parent_id and gp.name = '本部から'
where not exists (
    select 1 from public.folders f where f.name = v.name and f.parent_id = p.id
);

-- ハッカソン関係配下: 2025 / 2026
insert into public.folders (name, parent_id)
select v.name, p.id
from (values ('2025'), ('2026')) as v(name)
join public.folders p on p.name = 'ハッカソン関係'
join public.folders gp on gp.id = p.parent_id and gp.name = '本部から'
where not exists (
    select 1 from public.folders f where f.name = v.name and f.parent_id = p.id
);

-- ---- レベル3 ----
-- 熱中配下: MU
insert into public.folders (name, parent_id)
select 'MU', p.id
from public.folders p
join public.folders gp on gp.id = p.parent_id and gp.name = 'ターム別'
where p.name = '熱中'
  and not exists (
    select 1 from public.folders f where f.name = 'MU' and f.parent_id = p.id
);
