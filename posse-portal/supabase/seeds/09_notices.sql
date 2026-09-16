-- =============================================================
-- Seed: notices
--
-- スキーマ:
--   notices(id identity, title, body nullable, show_in_group default true,
--           group_id not null -> groups(id), author_id not null -> profiles(id),
--           created_at/updated_at default now())
--
-- 参照方針:
--   - group_id は group名 + folder名 で特定（同名 group は folder で区別）。
--   - author_id は profiles を固定UUIDで参照（本部お知らせは本部Role保持者など妥当な投稿者）。
--   - created_at は基準日 2026-09-15 前後の固定値。アーカイブ系は 2025年。
--     （テスト結果が安定するよう固定日付を使用）
--
-- 冪等性: (title, group_id) がまだ無ければ挿入 (where not exists)。
--
-- 投稿者UUID早見:
--   user3 = ...0003（本部 + 夏ハッカソン運営2026, class2）
--   user4 = ...0004（本部, class2）
--   user2 = ...0002（サーバントリーダー, class1）
--   user6 = ...0006（サーバントリーダー, class2）
--
-- 依存: profiles(04) / groups(07) が先に投入されていること。
-- =============================================================

-- 共通: group を (グループ名, フォルダ名) で解決するための JOIN を各 INSERT で行う。

-- ---- POSSE全体へのお知らせ（folder: 本部から）----
-- (1) POSSEフェス開催のお知らせ [タスクあり]  投稿者: 本部(user4)
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'POSSEフェス開催のお知らせ',
       E'今年もPOSSEフェスを開催します！\n各自スケジュールを確認のうえ、期限までに出欠回答をお願いします。\n当日の詳細は追って共有します。',
       g.id, '00000000-0000-0000-0000-000000000004', '2026-09-10 10:00:00+09', '2026-09-10 10:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '本部から'
where g.name = 'POSSE全体へのお知らせ'
  and not exists (select 1 from public.notices n where n.title = 'POSSEフェス開催のお知らせ' and n.group_id = g.id);

-- (2) 今月の全体スケジュールについて [タスクなし]  投稿者: 本部(user3)
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今月の全体スケジュールについて',
       E'今月の全体スケジュールを共有します。\n各種イベントの日程を確認しておいてください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-12 09:00:00+09', '2026-09-12 09:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '本部から'
where g.name = 'POSSE全体へのお知らせ'
  and not exists (select 1 from public.notices n where n.title = '今月の全体スケジュールについて' and n.group_id = g.id);

-- ---- 熱中タームへのお知らせ [タスクなし]  投稿者: 本部(user3) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '熱中ターム 今週のお知らせ',
       E'熱中ターム今週の連絡です。\n今週の予定と提出物を確認してください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-13 08:30:00+09', '2026-09-13 08:30:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where g.name = '熱中タームへのお知らせ'
  and not exists (select 1 from public.notices n where n.title = '熱中ターム 今週のお知らせ' and n.group_id = g.id);

-- ---- 横もく [タスクあり]  投稿者: 本部(user3) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週の横もくを入力してください',
       E'今週の横もくの時間です。\n今週の目標と取り組む内容をフォームに入力してください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-14 08:00:00+09', '2026-09-14 08:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where g.name = '横もく'
  and not exists (select 1 from public.notices n where n.title = '今週の横もくを入力してください' and n.group_id = g.id);

-- ---- MU①/②/③（folder: MU）----
-- MU① [タスクあり]
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週のMU①について',
       E'MU①の今週の進め方についてお知らせします。\n事前課題を確認のうえ参加してください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-13 12:00:00+09', '2026-09-13 12:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'MU'
where g.name = 'MU①'
  and not exists (select 1 from public.notices n where n.title = '今週のMU①について' and n.group_id = g.id);

-- MU② [タスクなし]
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週のMU②について',
       E'MU②の今週の連絡です。\n今週のテーマを共有します。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-13 12:05:00+09', '2026-09-13 12:05:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'MU'
where g.name = 'MU②'
  and not exists (select 1 from public.notices n where n.title = '今週のMU②について' and n.group_id = g.id);

-- MU③ [タスクなし]
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週のMU③について',
       E'MU③の今週の連絡です。\n今週のテーマを共有します。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-13 12:10:00+09', '2026-09-13 12:10:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'MU'
where g.name = 'MU③'
  and not exists (select 1 from public.notices n where n.title = '今週のMU③について' and n.group_id = g.id);

-- ---- POSSE①/②/③へのお知らせ（folder: 熱中）[タスクなし] ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'POSSE① イベント日程のお知らせ',
       E'POSSE①向けの今後のイベント日程をお知らせします。\n詳細は各自確認してください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-11 15:00:00+09', '2026-09-11 15:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where g.name = 'POSSE①へのお知らせ'
  and not exists (select 1 from public.notices n where n.title = 'POSSE① イベント日程のお知らせ' and n.group_id = g.id);

insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'POSSE② 連絡事項のお知らせ',
       E'POSSE②向けの連絡事項です。\n今週の集まりについて共有します。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-11 15:05:00+09', '2026-09-11 15:05:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where g.name = 'POSSE②へのお知らせ'
  and not exists (select 1 from public.notices n where n.title = 'POSSE② 連絡事項のお知らせ' and n.group_id = g.id);

insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'POSSE③ 日程調整のお知らせ',
       E'POSSE③向けの日程調整のお願いです。\n各自の都合を確認しておいてください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-11 15:10:00+09', '2026-09-11 15:10:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '熱中'
where g.name = 'POSSE③へのお知らせ'
  and not exists (select 1 from public.notices n where n.title = 'POSSE③ 日程調整のお知らせ' and n.group_id = g.id);

-- ---- 結束: プロダクトビジネスカリキュラム [タスクあり]  投稿者: 本部(user4) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'プロダクトビジネスカリキュラム 次回課題について',
       E'次回のプロダクトビジネスカリキュラムの課題についてお知らせします。\n期限までに課題を提出してください。',
       g.id, '00000000-0000-0000-0000-000000000004', '2026-09-08 10:00:00+09', '2026-09-08 10:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '結束'
where g.name = 'プロダクトビジネスカリキュラム'
  and not exists (select 1 from public.notices n where n.title = 'プロダクトビジネスカリキュラム 次回課題について' and n.group_id = g.id);

-- ---- 結束: 卒制 [タスクあり]  投稿者: 本部(user4) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '卒業制作 中間レビューについて',
       E'卒業制作の中間レビューを実施します。\n中間レビューまでに制作物と進捗資料を準備してください。',
       g.id, '00000000-0000-0000-0000-000000000004', '2026-09-05 10:00:00+09', '2026-09-05 10:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '結束'
where g.name = '卒制'
  and not exists (select 1 from public.notices n where n.title = '卒業制作 中間レビューについて' and n.group_id = g.id);

-- ---- サバリから: サバリからのお知らせ①（POSSE① folder）[タスクあり]  投稿者: SL(user2) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週のサバミについて',
       E'今週のサバミについてお知らせします。\n事前確認事項を確認のうえ、参加をお願いします。',
       g.id, '00000000-0000-0000-0000-000000000002', '2026-09-13 18:00:00+09', '2026-09-13 18:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'POSSE①'
join public.folders sb on sb.id = f.parent_id and sb.name = 'サバリから'
where g.name = 'サバリからのお知らせ①'
  and not exists (select 1 from public.notices n where n.title = '今週のサバミについて' and n.group_id = g.id);

-- ---- サバリから: かだサポ（POSSE① folder）[タスクなし]  投稿者: SL(user2) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '今週のかだサポについて',
       E'今週のかだサポの実施内容を共有します。\n参加できる方は各自ご確認ください。',
       g.id, '00000000-0000-0000-0000-000000000002', '2026-09-12 18:00:00+09', '2026-09-12 18:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'POSSE①'
join public.folders sb on sb.id = f.parent_id and sb.name = 'サバリから'
where g.name = 'かだサポ'
  and not exists (select 1 from public.notices n where n.title = '今週のかだサポについて' and n.group_id = g.id);

-- ---- サバリから: サバリからのお知らせ②（POSSE② folder）[タスクなし]  投稿者: SL(user6) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select 'POSSE② サバミ日程のお知らせ',
       E'POSSE②のサバミ日程についてお知らせします。\n各自スケジュールを確認してください。',
       g.id, '00000000-0000-0000-0000-000000000006', '2026-09-12 18:30:00+09', '2026-09-12 18:30:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = 'POSSE②'
join public.folders sb on sb.id = f.parent_id and sb.name = 'サバリから'
where g.name = 'サバリからのお知らせ②'
  and not exists (select 1 from public.notices n where n.title = 'POSSE② サバミ日程のお知らせ' and n.group_id = g.id);

-- ---- 夏ハッカソン運営: ハッカソン運営からのお知らせ（folder: 2026）[タスクあり]  投稿者: 運営(user3) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '夏ハッカソン運営MTGについて',
       E'夏ハッカソン2026の運営MTGを実施します。\n出欠を回答してください。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-13 20:00:00+09', '2026-09-13 20:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '2026'
where g.name = 'ハッカソン運営からのお知らせ'
  and not exists (select 1 from public.notices n where n.title = '夏ハッカソン運営MTGについて' and n.group_id = g.id);

-- ---- 夏ハッカソン運営: 夏ハッカソン2026（folder: 2026）[タスクなし]  投稿者: 運営(user3) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '夏ハッカソン2026 開催概要のお知らせ',
       E'夏ハッカソン2026の開催概要を共有します。\n詳細は今後順次アップデートします。',
       g.id, '00000000-0000-0000-0000-000000000003', '2026-09-14 20:00:00+09', '2026-09-14 20:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '2026'
where g.name = '夏ハッカソン2026'
  and not exists (select 1 from public.notices n where n.title = '夏ハッカソン2026 開催概要のお知らせ' and n.group_id = g.id);

-- ---- アーカイブ: 夏ハッカソン2025（folder: 2025, archived）[過去/タスクあり]  投稿者: 本部(user4) ----
insert into public.notices (title, body, group_id, author_id, created_at, updated_at)
select '夏ハッカソン2025 最終案内',
       E'夏ハッカソン2025の最終案内です。\n当日の持ち物と集合時間を確認してください。',
       g.id, '00000000-0000-0000-0000-000000000004', '2025-08-01 10:00:00+09', '2025-08-01 10:00:00+09'
from public.groups g
join public.folders f on f.id = g.folder_id and f.name = '2025'
where g.name = '夏ハッカソン2025'
  and not exists (select 1 from public.notices n where n.title = '夏ハッカソン2025 最終案内' and n.group_id = g.id);
