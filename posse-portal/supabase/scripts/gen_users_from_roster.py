#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
名簿CSV(possefess_user.csv)から、ユーザー関連のseedを生成する。

入力 : supabase/scripts/possefess_user.csv  (UTF-8, header: name,posse,period,email,)
出力 : supabase/seeds/01_auth_users.sql
        supabase/seeds/04_profiles.sql
        supabase/seeds/09_user_groups.sql
        supabase/seeds/13_notice_reads.sql
        supabase/seeds/15_task_submissions.sql

方針:
- email をキーに重複排除（同一人物の二重登録を除去。最初の出現を採用）。
- 本部 admin01(末尾90) は維持（お知らせ投稿者・ロール保持）。デモ user01/02/03 は名簿に置き換えるため出力しない。
- 既読/未読・タスク着手は「全ユーザー同一パターン」。所属グループ(user_groups)に紐づく
  お知らせ/タスクに対してのみ、除外リスト以外を既読/着手済みにする（アプリの可視範囲と整合）。

UUID: 本部= ...0090。名簿ユーザーは ...0001_0000_00NN 形式で衝突回避
      例: 00000000-0000-0000-0001-0000000000001 ... ではなく
      00000000-0000-0000-0000-0001000000NN (NN=1..) を採用。
"""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]        # supabase/
CSV = Path(__file__).resolve().parent / "possefess_user.csv"
SEEDS = ROOT / "seeds"

ADMIN_UUID = "00000000-0000-0000-0000-000000000090"

# POSSE別の学生所属グループ（08_groups.sql と一致）
#   posse: [所属グループID...]
POSSE_GROUPS = {
    1: [1, 9, 10, 15, 16],   # posse1, MU①前/後, かだサポ7.0①/7.5①
    2: [2, 11, 12, 17, 18],
    3: [3, 13, 14, 19, 20],
}
# 冬のDX（POSSE別）
DX_GROUP = {1: 21, 2: 22, 3: 23}
# 全員向けグループ
ALL_GROUPS = [4, 5, 6, 7, 8]  # 全体, 横もく前, 横もく後, HarborS, フェス

# 全員「未読」にするお知らせ（13_notice_reads.sql の方針と一致）
UNREAD_NOTICE_IDS = [6, 7, 21, 27, 33, 41, 43, 45, 64, 65]
# 全員「未着手」にするタスク（15_task_submissions.sql の方針と一致）
UNSUBMITTED_TASK_IDS = [2, 12, 15, 18, 19, 20, 21]


def uuid_for(n: int) -> str:
    # n=1..  ->  00000000-0000-0000-0000-0001000000NN
    return "00000000-0000-0000-0000-0001%08d" % n


def load_roster():
    rows = []
    seen_email = set()
    raw = CSV.read_bytes().decode("utf-8-sig")
    reader = csv.reader(raw.splitlines())
    header = next(reader)
    for parts in reader:
        if not parts or not any(p.strip() for p in parts):
            continue
        name = parts[0].strip()
        posse = parts[1].strip()
        period = parts[2].strip()
        email = parts[3].strip() if len(parts) > 3 else ""
        if not (name and posse and period and email):
            continue
        if email in seen_email:
            continue  # 重複メールは同一人物とみなしスキップ
        seen_email.add(email)
        rows.append({
            "name": name,
            "posse": int(posse),
            "period": period,   # numeric(3,1) だが 4/5/6/7 の整数文字列でOK
            "email": email,
        })
    # ゲストユーザー（POSSE① 6.0期 一般）。他のPOSSE①一般ユーザーと所属・既読/着手を揃える。
    if "gest@gmail.com" not in seen_email:
        seen_email.add("gest@gmail.com")
        rows.append({
            "name": "ゲスト",
            "posse": 1,
            "period": "6",
            "email": "gest@gmail.com",
        })
    return rows


def sql_str(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def main():
    roster = load_roster()
    users = []
    for i, r in enumerate(roster, start=1):
        users.append({**r, "uuid": uuid_for(i)})

    # ---- 01_auth_users.sql ----
    values = ",\n    ".join(
        "('%s'::uuid, %s)" % (u["uuid"], sql_str(u["email"])) for u in users
    )
    auth_sql = f"""-- 名簿({CSV.name})から生成した検証用ユーザー + 本部 admin01。
-- パスワードは全員 'password123'。生成元: scripts/gen_users_from_roster.py
insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    created_at, updated_at
)
select
'00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
extensions.crypt('password123', extensions.gen_salt('bf')), now(),
'{{"provider":"email","providers":["email"]}}', '{{}}','','','','',now(),now()
from (values
    ('{ADMIN_UUID}'::uuid, 'admin01@example.com'),
    {values}
) as u(id, email);

insert into auth.identities (
    id, user_id, provider_id, provider, identity_data,
    last_sign_in_at, created_at, updated_at
)
select
gen_random_uuid(), id, id::text, 'email',
jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
now(), now(), now()
from auth.users;
"""
    (SEEDS / "01_auth_users.sql").write_text(auth_sql, encoding="utf-8")

    # ---- 04_profiles.sql ----
    prof_rows = ["    ('%s', %s, %s, %d)" % (
        ADMIN_UUID, sql_str("本部太郎"), "6", 1)]
    for u in users:
        prof_rows.append("    ('%s', %s, %s, %d)" % (
            u["uuid"], sql_str(u["name"]), u["period"], u["posse"]))
    prof_sql = (
        "-- プロフィール（名簿 + 本部 admin01）。生成元: scripts/gen_users_from_roster.py\n"
        "-- period_id=periods.period_number, class_room_id=1/2/3(POSSE①②③)\n"
        "insert into public.profiles (id, name, period_id, class_room_id) values\n"
        + ",\n".join(prof_rows) + ";\n"
    )
    (SEEDS / "04_profiles.sql").write_text(prof_sql, encoding="utf-8")

    # ---- 09_user_groups.sql ----
    ug = []
    # 本部 admin01 は POSSE①(group1) に can_post=true（既存方針）
    ug.append("    ('%s'::uuid, 1, true)" % ADMIN_UUID)
    for u in users:
        gids = list(POSSE_GROUPS[u["posse"]]) + [DX_GROUP[u["posse"]]] + ALL_GROUPS
        for g in gids:
            ug.append("    ('%s'::uuid, %d, false)" % (u["uuid"], g))
    ug_sql = (
        "-- 所属グループ（名簿 + 本部）。生成元: scripts/gen_users_from_roster.py\n"
        "-- POSSE別(1/2/3,9-20,21-23) + 全員向け(4,5,6,7,8)。本部は group1 に can_post=true。\n"
        "insert into public.user_groups (user_id, group_id, can_post) values\n"
        + ",\n".join(ug) + ";\n"
    )
    (SEEDS / "09_user_groups.sql").write_text(ug_sql, encoding="utf-8")

    # ---- 13_notice_reads.sql ----
    unread = ", ".join(str(i) for i in UNREAD_NOTICE_IDS)
    reads_sql = f"""--
-- 既読。全ユーザー（profiles 全員）が、自分の所属グループのお知らせを既読にした状態。
-- read_at は各お知らせの created_at（投稿日時）で統一。全ユーザー同一パターン。
-- ただし下記のお知らせは「全員未読」にするため除外: {unread}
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
where n.id not in ({unread})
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
"""
    (SEEDS / "13_notice_reads.sql").write_text(reads_sql, encoding="utf-8")

    # ---- 15_task_submissions.sql ----
    unsub = ", ".join(str(i) for i in UNSUBMITTED_TASK_IDS)
    subs_sql = f"""--
-- 提出。全ユーザーが、自分の所属グループのタスクを完了した状態。全ユーザー同一パターン。
-- submitted_at は紐づくお知らせの created_at（公開日時）で統一。
-- ただし下記タスクは「全員未着手」にするため除外: {unsub}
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
where t.id not in ({unsub})
  and (
    exists (select 1 from public.user_roles ur
            join public.roles r on r.id = ur.role_id
            where ur.user_id = p.id and r.name = '本部')
    or (n.group_id is not null and exists (
        select 1 from public.user_groups ug
        where ug.user_id = p.id and ug.group_id = n.group_id))
  );
"""
    (SEEDS / "15_task_submissions.sql").write_text(subs_sql, encoding="utf-8")

    print(f"roster rows (deduped): {len(users)}")
    by_posse = {1: 0, 2: 0, 3: 0}
    for u in users:
        by_posse[u["posse"]] += 1
    print("by posse:", by_posse)
    print("wrote: 01_auth_users.sql, 04_profiles.sql, 09_user_groups.sql, 13_notice_reads.sql, 15_task_submissions.sql")


if __name__ == "__main__":
    main()
