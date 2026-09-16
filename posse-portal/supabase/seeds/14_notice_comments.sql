-- =============================================================
-- Seed: notice_comments
--
-- スキーマ:
--   notice_comments(id identity, notice_id not null -> notices(id) on delete cascade,
--                   author_id not null -> profiles(id), body text not null,
--                   created_at/updated_at default now())
--
-- 用途:
--   イベント・MU 等のお知らせに対する「欠席連絡」「遅刻連絡」「参加確認」などの
--   コメントを想定。同一 notice に複数コメントが付くケースを用意する。
--
-- 重要（アクセス整合）:
--   コメント著者は、その notice が属する group に所属するユーザーに限定する。
--   → user_groups を JOIN して所属を必ず検証する（所属外の著者を作らない）。
--
-- 参照方針:
--   - notice_id は notice title で解決。
--   - author_id は固定UUID（profiles）。
--   - created_at は notice.created_at 以降の自然な固定日時。
--
-- 冪等性: (notice_id, author_id, body) がまだ無ければ挿入 (where not exists)。
--
-- 依存: notices(09) / user_groups(08) / profiles(04)。
--
-- (notice_title, author_uuid, body, created_at) の組で指定。
-- =============================================================
insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at)
select n.id, v.author_id, v.body, v.created_at::timestamptz, v.created_at::timestamptz
from (values
    -- POSSEフェス開催のお知らせ（全員向け）: 欠席・遅刻・参加の複数コメント
    ('POSSEフェス開催のお知らせ', '00000000-0000-0000-0000-000000000005'::uuid,
        E'当日は所用のため欠席します。資料だけ後日共有いただけると助かります。', '2026-09-11 12:30:00+09'),
    ('POSSEフェス開催のお知らせ', '00000000-0000-0000-0000-000000000008'::uuid,
        E'電車の都合で15分ほど遅刻しそうです。開始には間に合うよう向かいます。', '2026-09-12 08:45:00+09'),
    ('POSSEフェス開催のお知らせ', '00000000-0000-0000-0000-000000000004'::uuid,
        E'午前中は別件があるため、午後から参加します。', '2026-09-12 13:10:00+09'),

    -- 今週のMU①について（MU①: user1, user2）: 遅刻連絡
    ('今週のMU①について', '00000000-0000-0000-0000-000000000002'::uuid,
        E'すみません、今週のMUは10分ほど遅れて参加します。', '2026-09-13 12:40:00+09'),

    -- 熱中ターム 今週のお知らせ（熱中）: 欠席連絡
    ('熱中ターム 今週のお知らせ', '00000000-0000-0000-0000-000000000006'::uuid,
        E'体調不良のため今週の集まりは欠席させてください。', '2026-09-13 09:30:00+09'),

    -- 夏ハッカソン運営MTGについて（運営: user3, user7）: 遅刻連絡
    ('夏ハッカソン運営MTGについて', '00000000-0000-0000-0000-000000000007'::uuid,
        E'バイトの都合でMTGに10分ほど遅れて参加します。議事録追えるようにしておきます。', '2026-09-13 20:30:00+09'),

    -- 卒業制作 中間レビューについて（結束: user4, user7, user8）: 欠席・相談
    ('卒業制作 中間レビューについて', '00000000-0000-0000-0000-000000000008'::uuid,
        E'中間レビュー当日は用事があり欠席します。別日程で個別に見ていただくことは可能でしょうか。', '2026-09-06 11:00:00+09'),

    -- 今週のサバミについて（サバリ①: user2）: 参加確認
    ('今週のサバミについて', '00000000-0000-0000-0000-000000000002'::uuid,
        E'今週のサバミ参加します。事前確認事項も確認済みです。', '2026-09-13 18:30:00+09')
) as v(notice_title, author_id, body, created_at)
join public.notices n on n.title = v.notice_title
-- 著者が notice の group に所属していることを検証（所属外の著者を防ぐ）
join public.user_groups ug on ug.user_id = v.author_id and ug.group_id = n.group_id
where not exists (
    select 1 from public.notice_comments c
    where c.notice_id = n.id and c.author_id = v.author_id and c.body = v.body
);
