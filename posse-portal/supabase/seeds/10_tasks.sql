-- =============================================================
-- Seed: tasks
--
-- スキーマ:
--   tasks(id identity, notice_id not null -> notices(id), title, due_at not null,
--         form_url nullable, is_required default true)
--
-- 参照方針:
--   - notice_id は notice title で解決（title は seed 内で一意）。
--   - due_at は基準日 2026-09-15 を前提に固定日付を使用（テスト結果が安定するため）。
--       期限切れ  : 2026-09-01 / 2026-09-05
--       期限が近い: 2026-09-17 / 2026-09-18 / 2026-09-19
--       期限前    : 2026-10-01 / 2026-10-20
--       過去(archive): 2025-08-10
--   - is_required: 必須(true) / 任意(false) の両方を用意。
--   - form_url: あり(ダミーURL) / なし(null) の両方を用意。
--
-- 冪等性: (notice_id, title) がまだ無ければ挿入 (where not exists)。
--
-- 依存: notices(09) が先に投入されていること。
-- =============================================================

-- (1) POSSEフェス出欠 : 必須 / form_urlあり / 期限が近い
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, 'POSSEフェスの出欠を回答する', '2026-09-18 23:59:00+09', 'https://example.com/forms/posse-fes', true
from public.notices n
where n.title = 'POSSEフェス開催のお知らせ'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = 'POSSEフェスの出欠を回答する');

-- (2) 横もく入力 : 任意 / form_urlあり / 期限が近い
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, '今週の横もくを入力する', '2026-09-17 18:00:00+09', 'https://example.com/forms/yokomoku', false
from public.notices n
where n.title = '今週の横もくを入力してください'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = '今週の横もくを入力する');

-- (3) MU①事前課題 : 任意 / form_urlなし / 期限前
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, 'MU①の事前課題を確認する', '2026-10-01 12:00:00+09', null, false
from public.notices n
where n.title = '今週のMU①について'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = 'MU①の事前課題を確認する');

-- (4) PBカリキュラム課題提出 : 必須 / form_urlあり / 期限切れ
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, 'プロダクトビジネスカリキュラムの課題を提出する', '2026-09-01 23:59:00+09', 'https://example.com/forms/pbc-assignment', true
from public.notices n
where n.title = 'プロダクトビジネスカリキュラム 次回課題について'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = 'プロダクトビジネスカリキュラムの課題を提出する');

-- (5) 卒制中間レビュー資料 : 必須 / form_urlなし / 期限前
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, '卒業制作の中間レビュー資料を準備する', '2026-10-20 23:59:00+09', null, true
from public.notices n
where n.title = '卒業制作 中間レビューについて'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = '卒業制作の中間レビュー資料を準備する');

-- (6) サバミ参加 : 任意 / form_urlなし / 期限が近い
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, 'サバミに参加する', '2026-09-19 19:00:00+09', null, false
from public.notices n
where n.title = '今週のサバミについて'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = 'サバミに参加する');

-- (7) 夏ハッカソン運営MTG出欠 : 必須 / form_urlあり / 期限切れ
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, '夏ハッカソン運営MTGの出欠を回答する', '2026-09-05 23:59:00+09', 'https://example.com/forms/hackathon-mtg', true
from public.notices n
where n.title = '夏ハッカソン運営MTGについて'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = '夏ハッカソン運営MTGの出欠を回答する');

-- (8) 夏ハッカソン2025 最終案内（過去/アーカイブ）: 必須 / form_urlなし / 過去期限
insert into public.tasks (notice_id, title, due_at, form_url, is_required)
select n.id, '夏ハッカソン2025の持ち物を確認する', '2025-08-10 09:00:00+09', null, true
from public.notices n
where n.title = '夏ハッカソン2025 最終案内'
  and not exists (select 1 from public.tasks t where t.notice_id = n.id and t.title = '夏ハッカソン2025の持ち物を確認する');
