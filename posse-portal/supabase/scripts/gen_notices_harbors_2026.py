#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
HarborS（group21, 定期, 全員閲覧, 投稿=本部, active）の
利用案内お知らせ4件 / コメント / 既読 を生成する。新規タスクは作らない。

熱中MU・横もくのデータを維持するため、本スクリプトは
gen_notices_yokomoku_2026（内部で gen_notices_mu をimport）を import して
MU+横もくの行を取得し、その続き番号で HarborS 行を採番し、全部を結合して書き出す。
→ 本スクリプト実行で「熱中MU + 横もく + HarborS」が整合的に再生成される（決定的・idempotent）。

対象グループ(08_groups.sql): 21 HarborS利用_2026 (harbors, 2026-05-03〜2027-05-02, active)
閲覧=全員(1-80) / 投稿=本部ロールのみ。基準日 2026-10-19。

【仮設定の明記】
- お知らせ④の代替作業場所「渋谷共同作業スペースA」「各日17:00〜20:00」および
  アクセスURL(example.com)は、実在の手配済み会場ではなく、シード用の仮設定である。
- 利用可能な曜日・時間・定員・予約方法など「確認できない運用ルール」は本文に書かない。
- 青学生向けの団体登録依頼／「美竹の丘」関連は作らない。
"""
import sys
from pathlib import Path
sys.path.insert(0, "supabase/scripts")
import gen_notices_yokomoku_2026 as yk  # import時に MU+横もく も再生成される
mu = yk.mu

SEEDS = Path("supabase/seeds")
uid = mu.uid
esc = mu.esc

G_HB = 21
HB_AUTHOR = 1          # 投稿本部（本部ロール, 全グループ投稿可）。問い合わせ先＝担当本部で一致。
HB_MEMBERS = set(range(1, 81))  # 全員
HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}

# ---- お知らせ本文（4件） ----
BODY1 = (
    "【HarborSを利用する前・帰る前に確認してください】\\n"
    "こんにちは！HarborSを気持ちよく使うために、利用前と帰る前のチェックをお願いします🙏\\n\\n"
    "■利用する前に\\n"
    "・このグループの最新の利用案内・利用制限を確認してください\\n"
    "・利用できるか不安なときや、大人数で使いたいときは、事前に担当本部へ相談してください\\n\\n"
    "■帰る前に（原状復帰）\\n"
    "・使った机・椅子・備品は元の状態に戻してください\\n"
    "・私物を置き忘れないように確認してください\\n"
    "・ごみは放置せず持ち帰る／所定の方法で処理してください\\n\\n"
    "■みんなで使う場所です\\n"
    "HarborSはほかの利用者や社員の方も使う場所です。お互いが気持ちよく使えるよう配慮をお願いします😊\\n\\n"
    "■不明点\\n利用可否や使い方で分からないことは、このお知らせのコメント欄か担当本部へどうぞ💬"
)
BODY2 = (
    "【HarborSに置いている荷物を確認してください】\\n"
    "いつもHarborSの利用ありがとうございます！\\n"
    "共有スペースに荷物やごみが残っているようなので、心当たりのある方は確認をお願いします🙌\\n\\n"
    "■お願いしたいこと\\n"
    "・自分の荷物は持ち帰ってください\\n"
    "・不要なものは所定の方法で片付けてください\\n"
    "・置いたままにしてよいか分からないものは、担当本部へ相談してください\\n\\n"
    "■お願い（トラブル防止）\\n"
    "持ち主の分からない荷物を、自己判断で捨てないようにしてください。\\n"
    "必要な人のものかもしれないので、まずはこのグループで声かけ・確認をお願いします🙏\\n\\n"
    "■連絡\\n片付けた報告や、荷物についての質問は、このお知らせのコメント欄にどうぞ💬"
)
BODY3 = (
    "【10/5〜10/7｜オフィス利用制限のお知らせ】\\n"
    "重要な連絡です。ISMS審査のため、下記の期間はHarborS（オフィス）の利用が制限されます。\\n\\n"
    "■利用できない期間\\n2026/10/5(月)〜10/7(水) の3日間\\n\\n"
    "■内容\\n"
    "・審査期間中は、社員以外の入室ができません\\n"
    "・対象期間は終日利用できません（日中・夜間とも不可）\\n\\n"
    "■前日(10/4 日)に利用する人へ\\n"
    "・帰宅時に必ず原状復帰してください\\n"
    "・机・椅子・備品を元に戻し、私物の置き忘れがないか確認してください\\n\\n"
    "■代替の作業場所について\\n"
    "期間中の代替作業場所は、確定しだいこのグループで改めて案内します📌\\n\\n"
    "■不明点\\n利用制限について分からないことは、このお知らせのコメント欄で質問してください💬"
)
BODY4 = (
    "【10/5〜10/7｜代替作業場所のご案内】\\n"
    "先日お知らせした利用制限(10/5〜10/7)に伴い、代替の作業場所を案内します🙌\\n\\n"
    "■対象日\\n2026/10/5(月)〜10/7(水)\\n\\n"
    "■利用時間\\n各日 17:00〜20:00\\n\\n"
    "■会場\\n渋谷共同作業スペースA\\n"
    "アクセス：https://example.com/harbors/temporary-space\\n\\n"
    "■お願い\\n"
    "・利用可能時間より前の入室はしないでください\\n"
    "・無断での延長はしないでください\\n"
    "・退室時は机・椅子を元に戻し、私物やごみを残さないでください\\n\\n"
    "■補足\\n会場・利用時間はシード用の仮の設定です。利用制限期間(10/5〜10/7)以外の案内ではありません。\\n\\n"
    "■不明点\\n当日の動きで分からないことは、このお知らせのコメント欄で質問してください💬"
)

# notice: (slot, title, body, 投稿日時)
HB_NOTICES = [
    ("n1", "HarborSを利用する前・帰る前に確認してください", BODY1, "2026-09-01 12:00:00+09"),
    ("n2", "HarborSに置いている荷物を確認してください",     BODY2, "2026-09-07 12:00:00+09"),
    ("n3", "10/5〜10/7｜オフィス利用制限のお知らせ",         BODY3, "2026-09-18 16:30:00+09"),
    ("n4", "10/5〜10/7｜代替作業場所のご案内",               BODY4, "2026-10-02 12:00:00+09"),
]

notice_start = max([n[0] for n in mu.notices] + [r[0] for r in yk.yk_notice_rows]) + 1  # 25
hb_notice_rows = []  # (id, title, body, group, author, created)
hb_nid = {}          # slot -> id
nid = notice_start
for slot, title, body, created in HB_NOTICES:
    hb_notice_rows.append((nid, title, body, G_HB, HB_AUTHOR, created))
    hb_nid[slot] = nid
    nid += 1

# ---- コメント（6〜8件） ----
# 投稿者はHarborS閲覧者(全員1-80)の一般メンバー。本部回答は user1。
# 在籍時期の都合で、9月以前の履歴には既存の6.0〜7.0期生(1-17等)を使う。
def ck(u):
    assert u in HB_MEMBERS or u in HONBU, "author %d 閲覧不可" % u
hb_comments = []  # (notice_id, author, body, created)
def addc(slot, author, body, created):
    ck(author)
    hb_comments.append((hb_nid[slot], author, body, created))

# n1(利用前後の確認 09-01投稿): 利用前の質問 → 本部回答
addc("n1", 4,  "MUに10人ほどで対面参加したいのですが、事前に確認した方がいいですか？", "2026-09-02 10:00:00+09")
addc("n1", 1,  "はい！利用日・時間・人数を担当本部へ事前に連絡してください。ほかの利用予定と合わせて確認します！", "2026-09-02 12:30:00+09")  # 本部
# n2(荷物・片付け 09-07投稿): 片付けの報告 ×2（うち user12 は後述の代表状態に使用）
addc("n2", 12, "置いていた荷物は自分のものでした。今日持ち帰ります。失礼しました！", "2026-09-07 19:00:00+09")
addc("n2", 6,  "荷物を持ち帰り、使っていた机も元の状態へ戻しました！", "2026-09-08 09:30:00+09")
# n3(利用制限 09-18投稿): 利用制限の確認 → 本部回答（回答は代替案内公開 10-02 以降）
addc("n3", 7,  "10/6の夕方も利用できない、という理解で合っていますか？", "2026-09-19 11:00:00+09")
addc("n3", 1,  "はい、10/5〜10/7は終日入室できません。代替場所の案内を確認してください！", "2026-10-02 13:00:00+09")  # 本部(10-02以降)
# n4(代替場所 10-02投稿): 代替場所の質問 → 本部回答
addc("n4", 8,  "作業が早く終わった場合は、途中で退出しても大丈夫ですか？", "2026-10-02 15:00:00+09")
addc("n4", 1,  "大丈夫です！使った場所を片付けてから退出してください。", "2026-10-02 16:20:00+09")  # 本部

# ---- 既読（代表ユーザーで4状態）----
# 新規タスクなし → 提出データは作らない。
hb_reads = []  # (notice_id, user, at)
def addr(slot, u, at):
    ck(u)
    hb_reads.append((hb_nid[slot], u, at))

# user09: 未読の利用案内        -> HarborSのどのnoticeにも既読行を作らない
# user10: 既読の利用案内        -> n1 既読
addr("n1", 10, "2026-09-01 13:00:00+09")
# user11: 利用制限は既読だが代替場所は未読 -> n3 既読 / n4 既読なし
addr("n3", 11, "2026-09-18 18:00:00+09")
# user12: 片付け案内を既読かつコメント済 -> n2 既読（コメントは上の片付け報告で投稿済み）
addr("n2", 12, "2026-09-07 18:45:00+09")

# コメント投稿者は、その時点で元のお知らせを既読にする（コメント日時以前の既読を付与）
# 既にreadがある人は重複させない。
read_keys = set()
def ensure_read(slot, u, at):
    key = (hb_nid[slot], u)
    if key in read_keys:
        return
    read_keys.add(key)
    hb_reads.append((hb_nid[slot], u, at))
# 先に明示readを登録
for nidv, u, at in list(hb_reads):
    read_keys.add((nidv, u))
# コメント者の既読を保証（コメントより少し前）
COMMENT_READ_AT = {
    ("n1", 4): "2026-09-02 09:30:00+09",
    ("n1", 1): None,   # 本部はread不要（ロールで閲覧）。付けない
    ("n2", 12): None,  # user12 のn2既読は上で明示登録済み
    ("n2", 6): "2026-09-08 09:00:00+09",
    ("n3", 7): "2026-09-19 10:30:00+09",
    ("n3", 1): None,
    ("n4", 8): "2026-10-02 14:30:00+09",
    ("n4", 1): None,
}
for (slot, u), at in COMMENT_READ_AT.items():
    if at is None:
        continue
    ensure_read(slot, u, at)

# =====================================================================
# 結合して書き出し（MU + 横もく + HarborS）
# =====================================================================
def write_notices():
    lines = ["--",
             "-- お知らせ（熱中MU=1-18 / 横もく=19-24 / HarborS=25-28）。",
             "-- 生成: gen_notices_harbors_2026.py（内部で横もく・MUも再生成。idempotent）。",
             "-- HarborS(group21): author=本部(user1,role2), show_in_group=true, タスクなし。",
             "--",
             "insert into public.notices (id, title, body, show_in_group, group_id, author_id, role_id, created_at, updated_at) values"]
    rows = []
    for n_id, title, body, g, author, created, slot, p in mu.notices:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in yk.yk_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in hb_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
    (SEEDS / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_tasks():
    # HarborS はタスクを追加しない。MU+横もくのタスクのみ維持。
    lines = ["--",
             "-- タスク（熱中MU=1-12 / 横もく=13-16）。HarborS(25-28)はタスクなし。",
             "-- due_at はお知らせ本文の期限と一致。",
             "--",
             "insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values"]
    rows = []
    for t_id, n_id, title, body, due, form_url, required, key in mu.tasks:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in yk.yk_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
    (SEEDS / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_comments():
    lines = ["--",
             "-- コメント（熱中MU + 横もく + HarborS）。author は対象グループのメンバーまたは本部。",
             "-- 本部(user1)の回答は質問より後の日時。HarborSの利用制限回答は代替案内公開(10-02)以降。",
             "--",
             "insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values"]
    rows = []
    for n_id, author, body, created in mu.comments:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    for n_id, author, body, created in yk.yk_comments:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    for n_id, author, body, created in hb_comments:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_reads():
    lines = ["--",
             "-- 既読（熱中MU + 横もく + HarborS）。user は対象グループのメンバー。read_at は投稿後〜基準日2026-10-19以内。",
             "-- HarborS代表(group21): user09=未読 / user10=n1既読 / user11=n3(制限)既読&n4(代替)未読 / user12=n2(片付け)既読&コメント済",
             "--",
             "insert into public.notice_reads (notice_id, user_id, read_at) values"]
    rows = []
    for n_id, u, at in mu.reads:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    for n_id, u, at in yk.yk_reads:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    for n_id, u, at in hb_reads:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_subs():
    # HarborS は提出なし。MU+横もくの提出のみ維持。
    lines = ["--",
             "-- 提出（熱中MU + 横もく）。HarborS(25-28)はタスクなしのため提出なし。",
             "-- submitted_at はタスク公開後〜基準日2026-10-19以内。",
             "--",
             "insert into public.task_submissions (task_id, user_id, submitted_at) values"]
    rows = []
    for t_id, u, at in mu.subs:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    for t_id, u, at in yk.yk_subs:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

write_notices()
write_tasks()
write_comments()
write_reads()
write_subs()

print("MU: n=%d t=%d c=%d r=%d s=%d" % (len(mu.notices), len(mu.tasks), len(mu.comments), len(mu.reads), len(mu.subs)))
print("YK: n=%d t=%d c=%d r=%d s=%d" % (len(yk.yk_notice_rows), len(yk.yk_task_rows), len(yk.yk_comments), len(yk.yk_reads), len(yk.yk_subs)))
print("HB: n=%d t=0 c=%d r=%d s=0" % (len(hb_notice_rows), len(hb_comments), len(hb_reads)))
print("HB notice ids:", [r[0] for r in hb_notice_rows])
