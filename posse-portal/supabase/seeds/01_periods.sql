-- =============================================================
-- Seed: periods
-- 期生 1 〜 7.5 を 0.5 刻みで作成。
--
-- 注意: periods.period_number は integer 型のため小数を保持できない。
--   → 「期生 × 2」を整数として格納する（1 -> 2, 1.5 -> 3, ... 7.5 -> 15）。
--     表示側で /2 することで元の期生に戻す想定。
--   term は情報がないため null。
-- 冪等性のため on conflict do nothing。
-- =============================================================
insert into public.periods (period_number, term) values
    (2,  null),   -- 1
    (3,  null),   -- 1.5
    (4,  null),   -- 2
    (5,  null),   -- 2.5
    (6,  null),   -- 3
    (7,  null),   -- 3.5
    (8,  null),   -- 4
    (9,  null),   -- 4.5
    (10, null),   -- 5
    (11, null),   -- 5.5
    (12, null),   -- 6
    (13, null),   -- 6.5
    (14, null),   -- 7
    (15, null)    -- 7.5
on conflict (period_number) do nothing;
