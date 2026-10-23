--
-- 提出。全ユーザーが、自分の所属グループのタスクを完了した状態。全ユーザー同一パターン。
-- submitted_at は紐づくお知らせの created_at（公開日時）で統一。
-- ただし下記タスクは「全員未着手」にするため除外: 2, 12, 15, 18, 19, 20, 21
--   2        = 横もく week5-8 参加コマ申請
--   12,15,18 = 後期MU第2回 講演会感想
--   19,20,21 = 冬のDX 参加可否
-- タスクは notice のグループに紐づく。可視なユーザーにのみ提出を作る。
--
insert into public.task_submissions (task_id, user_id, submitted_at)
select t.id, p.id, n.created_at
from public.tasks t
join public.notices n on n.id = t.notice_id
join public.profiles p on true
where t.id not in (2, 12, 15, 18, 19, 20, 21)
  and (
    exists (select 1 from public.user_roles ur
            join public.roles r on r.id = ur.role_id
            where ur.user_id = p.id and r.name = '本部')
    or (n.group_id is not null and exists (
        select 1 from public.user_groups ug
        where ug.user_id = p.id and ug.group_id = n.group_id))
  );
