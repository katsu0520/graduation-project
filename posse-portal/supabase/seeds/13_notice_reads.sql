--
-- 既読。全ユーザー（profiles 全員）が、自分の所属グループのお知らせを既読にした状態。
-- read_at は各お知らせの created_at（投稿日時）で統一。全ユーザー同一パターン。
-- ただし下記のお知らせは「全員未読」にするため除外: 6, 7, 21, 27, 33, 41, 43, 45, 64, 65
--   6,7     = 横もく 10/20（WEEK3 / week5-8申請）
--   21,27,33= 後期MU 第3回
--   41,43,45= かださぽ 10/22 SQL,Docker（7.5①②③）
--   64,65   = POSSEフェス 10/20（ハッカソン / 当日詳細）
-- 本部(admin01)は全グループ可視のため、未読指定以外の全お知らせを既読にする。
--
insert into public.notice_reads (notice_id, user_id, read_at)
select n.id, p.id, n.created_at
from public.notices n
join public.profiles p on true
where n.id not in (6, 7, 21, 27, 33, 41, 43, 45, 64, 65)
  and (
    -- 本部ロール保持者は全お知らせ可視
    exists (select 1 from public.user_roles ur
            join public.roles r on r.id = ur.role_id
            where ur.user_id = p.id and r.name = '本部')
    -- それ以外は、お知らせのグループに所属している場合のみ
    or (n.group_id is not null and exists (
        select 1 from public.user_groups ug
        where ug.user_id = p.id and ug.group_id = n.group_id))
  );
