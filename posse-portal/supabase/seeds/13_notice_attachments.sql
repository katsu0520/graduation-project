-- =============================================================
-- Seed: notice_attachments
--
-- スキーマ:
--   notice_attachments(id identity, notice_id not null -> notices(id) on delete cascade,
--                      path text not null, file_name text not null, mime_type text not null)
--
-- 用途:
--   画像がある notice に添付する。同じお知らせに画像が2つ入るケースも用意する。
--   path は Supabase Storage 上の想定パス（実ファイルは未配置のダミー）。
--   バケットは 'notice-attachments' を想定し、path は "notices/{notice_id}/..." 形式。
--
-- 参照方針:
--   - notice_id は notice title で解決（title は seed 内で一意）。
--
-- 冪等性: (notice_id, path) がまだ無ければ挿入 (where not exists)。
--
-- 依存: notices(09) が先に投入されていること。
--
-- (notice_title, path, file_name, mime_type) の組で指定。
-- =============================================================
insert into public.notice_attachments (notice_id, path, file_name, mime_type)
select n.id, v.path, v.file_name, v.mime_type
from (values
    -- POSSEフェス開催のお知らせ: フライヤー2枚（同一noticeに2添付）
    ('POSSEフェス開催のお知らせ', 'notices/posse-fes/flyer_front.png', 'POSSEフェス2026_表.png', 'image/png'),
    ('POSSEフェス開催のお知らせ', 'notices/posse-fes/flyer_back.png',  'POSSEフェス2026_裏.png', 'image/png'),

    -- 夏ハッカソン2026 開催概要のお知らせ: バナー1枚
    ('夏ハッカソン2026 開催概要のお知らせ', 'notices/hackathon-2026/banner.jpg', '夏ハッカソン2026_バナー.jpg', 'image/jpeg'),

    -- 今週のMU①について: 資料キャプチャ1枚
    ('今週のMU①について', 'notices/mu1/material_week.png', 'MU①_今週の資料.png', 'image/png'),

    -- 夏ハッカソン2025 最終案内（アーカイブ）: 会場マップ2枚（過去noticeにも複数添付）
    ('夏ハッカソン2025 最終案内', 'notices/hackathon-2025/venue_map.png',  '会場マップ.png',   'image/png'),
    ('夏ハッカソン2025 最終案内', 'notices/hackathon-2025/timetable.jpg',  'タイムテーブル.jpg', 'image/jpeg')
) as v(notice_title, path, file_name, mime_type)
join public.notices n on n.title = v.notice_title
where not exists (
    select 1 from public.notice_attachments a where a.notice_id = n.id and a.path = v.path
);
