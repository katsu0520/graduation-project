#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
課題サポート（かだサポ）6グループのお知らせ21件 / コメント / 既読 を生成する。新規タスクなし。
  7.0（archived）: ①=group60 ②=group66 ③=group72  … 各4件（計12）
  7.5（active）  : ①=group61 ②=group67 ③=group73  … 各3件（計9）
閲覧=自POSSEの人(①1-20 ②21-40 ③41-60) / 投稿=自POSSEサバリ(can_post=true)。

他グループ(MU/横もく/HarborS/POSSEフェス)維持のため、gen_notices_posse_fes_2026 を import し
（内部で harbors→yokomoku→mu も再生成）、続き番号(notice35-, taskは追加なし)で結合して書き出す。
→ 本スクリプト実行で全グループのnotice系が整合的に再生成される（idempotent）。

【仮設定/実例の区別】
- 7.0①〜④ と 7.5①② の内容・日時は、③(POSSE③)の実例を参考にした補完設定。
- 7.5③（バックエンド, 10/19 17:30-19:00）はテーマ・日時を実例参考。
- 会場・担当者はシード用の仮設定（実在の鍵/入室コード/Wi-Fi等は不使用）。会場変更例を1件含む。
- 基準日 2026-10-19。7.5期生(各POSSE末尾 18-20/38-40/58-60)に5〜6月履歴は付けない。
"""
import sys
from pathlib import Path
sys.path.insert(0, "supabase/scripts")
import gen_notices_posse_fes_2026 as pf  # 全chainを再生成
hb = pf.hb; yk = pf.yk; mu = pf.mu

SEEDS = Path("supabase/seeds")
uid = mu.uid
esc = mu.esc

# POSSE定義: 番号 -> (7.0group, 7.5group, 生徒range, サバリ[投稿=sabari0], 講師, 出欠担当)
# 投稿者=サバリ(posters)。講師/出欠担当も自POSSEのサバリから選び、①②③で混在させない。
POSSE = {
    1: dict(g70=60, g75=61, students=range(1, 21),  author=2,  koushi=2,  shukketsu=3,  num="①", pn=1),
    2: dict(g70=66, g75=67, students=range(21, 41), author=22, koushi=22, shukketsu=23, num="②", pn=2),
    3: dict(g70=72, g75=73, students=range(41, 61), author=42, koushi=42, shukketsu=43, num="③", pn=3),
}
# 7.5期生(履歴を付けない=前期お知らせの既読/コメントから除外する対象)
P75 = {1: set(range(18, 21)), 2: set(range(38, 41)), 3: set(range(58, 61))}
# 前期(6.0-7.0期)在籍者 = 各POSSEの 7.5期を除いた 1..17 / 21..37 / 41..57
def zenki_members(pn):
    base = {1: 1, 2: 21, 3: 41}[pn]
    return set(range(base, base + 17))  # 6.0×7+6.5×3+7.0×7 = 17人

HONBU = {1,21,41,61,62,66,67,68,71,72,73,74,75}
SABARI = {1,2,3,21,22,23,41,42,43,61,62,63,64,65}

def name(u):
    # プロフィール氏名の姓だけ軽く使う代わりに、担当表記はシードのuser番号で一貫させる。
    return "user%02d" % u

def venue(pn, alt=False):
    if alt:
        return "貸会議室A（variはシード用の仮会場）"
    return {1: "渋谷オフィス 3F 作業スペース", 2: "渋谷オフィス 4F 作業スペース", 3: "渋谷オフィス 5F 作業スペース"}[pn]
MAP = "https://example.com/kadai-support/venue-map"

def staff_block(d, alt=False):
    return ("■会場\\n%s\\nアクセス：%s\\n\\n"
            "■講義担当\\n%s（POSSE%d担当）\\n\\n"
            "■出欠担当\\n%s（POSSE%d担当）"
            % (venue(d["pn"], alt), MAP, name(d["koushi"]), d["pn"], name(d["shukketsu"]), d["pn"]))

# ---- 7.0 本文（4件） ----
def b70_1(d):
    return ("今週からPOSSE%sの課題サポート（かだサポ）が始まります！🙌\\n"
     "初回は「Webサイトの仕組み」と「HTMLの基礎」を扱います。\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・Webサイトがどう表示されるかの仕組みと、HTMLの基礎を学びます\\n"
     "・これからのカリキュラムや新人ハッカソンの土台になる内容です\\n"
     "・初心者の人も安心して参加してください！\\n\\n"
     "■開催日時\\n2026/5/12(火) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n・いま取り組んでいるカリキュラム\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加もOKです！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人で遅刻・欠席する場合は、このお知らせのコメント欄に連絡してください💬"
     % (d["num"], staff_block(d)))
def b70_2(d):
    return ("前回のHTMLに続いて、今回は見た目を整える「CSSの基礎」を扱います！🎨\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・CSSの基礎と、display:flex・中央寄せなどのレイアウトを確認します\\n"
     "・「思った位置に配置できない」などのつまずきも一緒に解消しましょう\\n\\n"
     "■開催日時\\n2026/5/14(木) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n・自分のコードや、質問したい箇所\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加もOKです！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % staff_block(d))
def b70_3(d):
    return ("新人ハッカソンに向けて、チーム開発に欠かせない「GitHubの基礎」を扱います！🐙\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・変更の記録・共有や、ブランチの考え方など基本操作を学びます\\n"
     "・操作に慣れていない人も歓迎です！一緒に手を動かしましょう\\n\\n"
     "■開催日時\\n2026/5/16(土) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n・GitHubアカウント\\n"
     "※パスワードなどの認証情報はコメントに書かないでください🙏\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加もOKです！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % staff_block(d))
def b70_4(d):
    return ("今回はGitHubの「issue」を使った開発の進め方を扱います！📝\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・issueでタスクを整理し、取り組む作業を明確にしてから開発する流れを学びます\\n"
     "・チームで作業を共有するときの疑問も相談できます\\n"
     "・新人ハッカソン前の不安を解消する機会にしてください！\\n\\n"
     "■開催日時\\n2026/5/30(土) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n・取り組んでいるカリキュラム\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加もOKです！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % staff_block(d))

# ---- 7.5 本文（3件） ----
def b75_1(d):
    return ("7.5期生の入会に合わせて、後期のPOSSE%s課題サポートが始まります！🎉\\n"
     "カリキュラムを進めながら、分からないことを相談できる場です。\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・最初はHTML・CSSの基本を確認します\\n"
     "・既存生も、自分の課題や質問を持って参加できます\\n"
     "・質問がまだまとまっていなくても大丈夫です！\\n\\n"
     "■開催日時\\n2026/10/8(木) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n・充電器\\n・取り組むカリキュラム\\n\\n"
     "%s\\n\\n"
     "■参加について\\n初心者・途中参加・当日参加も歓迎です！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % (d["num"], staff_block(d)))
def b75_2(d):
    return ("今回は「GitHubの操作」を一緒に確認します！🐙\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・変更の記録・共有など、GitHubの基本操作を確認します\\n"
     "・カリキュラム中に困った操作や、分からないまま進めている箇所を整理できます\\n\\n"
     "■開催日時\\n2026/10/15(木) 17:00〜19:00\\n\\n"
     "■事前準備\\n・PC\\n"
     "※アカウントの招待や閲覧権限の個別不具合は、担当者へ個別に連絡してください。\\n"
     "※公開コメントにメールアドレスや認証情報は書かないでください🙏\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加もOKです！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % staff_block(d))
def b75_3(d):
    return ("今回は「バックエンドの概念」を扱います！💻\\n\\n"
     "■この講座の内容と参加するメリット\\n"
     "・ph2のカリキュラムに進む人を中心に、バックエンドの概念を確認します\\n"
     "・サーバーやデータのやり取りの全体像をつかめます\\n"
     "・まだ学習前の人も参加できます（※ここでの「ph2」は当日の学習内容の目安で、参加条件ではありません）\\n\\n"
     "■開催日時\\n2026/10/19(月) 17:30〜19:00\\n\\n"
     "■事前準備\\n・PC\\n\\n"
     "%s\\n\\n"
     "■参加について\\n途中参加・途中退出、当日参加も歓迎です！\\n\\n"
     "■遅刻・欠席\\n参加予定だった人は、このお知らせのコメント欄に連絡してください💬"
     % staff_block(d))

# notice定義: (slot, title, bodyfn, group_key(70/75), 投稿日時)
N70 = [
    ("h1", "かだサポ｜Webサイトの仕組み・HTML基礎", b70_1, "g70", "2026-05-11 18:00:00+09"),
    ("h2", "かだサポ｜CSSの基礎とレイアウトを学ぼう", b70_2, "g70", "2026-05-13 18:00:00+09"),
    ("h3", "かだサポ｜チーム開発に向けたGitHub基礎", b70_3, "g70", "2026-05-15 18:00:00+09"),
    ("h4", "かだサポ｜issueを使った開発の進め方",     b70_4, "g70", "2026-05-29 18:00:00+09"),
]
N75 = [
    ("k1", "後期のかだサポが始まります！",           b75_1, "g75", "2026-10-06 18:00:00+09"),
    ("k2", "かだサポ｜GitHubの操作を一緒に確認しよう", b75_2, "g75", "2026-10-14 18:00:00+09"),
    ("k3", "かだサポ｜バックエンドの仕組みを学ぼう",   b75_3, "g75", "2026-10-19 09:00:00+09"),
]

notice_start = max([n[0] for n in mu.notices] + [r[0] for r in yk.yk_notice_rows]
                   + [r[0] for r in hb.hb_notice_rows] + [r[0] for r in pf.pf_notice_rows]) + 1  # 35
ks_notice_rows = []   # (id, title, body, group, author, created, role=1)
ks_nid = {}           # (pn, slot) -> id
nid = notice_start
for pn, d in POSSE.items():
    for slot, title, bodyfn, gkey, created in (N70 + N75):
        g = d[gkey]
        body = bodyfn(d)
        ks_notice_rows.append((nid, title, body, g, d["author"], created))
        ks_nid[(pn, slot)] = nid
        nid += 1

# ---- コメント（各POSSE 6-8件） ----
def viewers(pn):
    return set(POSSE[pn]["students"])
def ck(u, pn):
    assert u in viewers(pn) or u in HONBU, "author %d がPOSSE%d閲覧不可" % (u, pn)
ks_comments = []  # (notice_id, author, body, created)
def addc(pn, slot, author, body, created):
    ck(author, pn)
    ks_comments.append((ks_nid[(pn, slot)], author, body, created))

# 前期(7.0)は6.0-7.0期生(7.5期除外)。後期(7.5)は全員可。
# サバリ回答は各POSSEのサバリ。会場変更は開催前に投稿し本文も更新(別途本文に反映)。
for pn, d in POSSE.items():
    sab = d["author"]  # 回答サバリ
    zen = sorted(zenki_members(pn))  # 前期在籍(7.5除外)
    g70_students = [u for u in zen if u not in SABARI]  # 一般(前期)
    all_students = [u for u in viewers(pn) if u not in SABARI]
    s = g70_students
    # --- 7.0① HTML(開催5/12): 途中参加→サバリ回答
    addc(pn, "h1", s[0], "授業があるので、17時30分ごろから参加します！", "2026-05-12 15:00:00+09")
    addc(pn, "h1", sab,  "了解です！着いたらそのまま合流してください🙌", "2026-05-12 16:00:00+09")
    # --- 7.0② CSS(開催5/14): 学習内容の質問→サバリ回答
    addc(pn, "h2", s[1], "HTMLの課題がまだ終わっていないのですが、CSSの回に参加しても大丈夫ですか？", "2026-05-13 20:00:00+09")
    addc(pn, "h2", sab,  "大丈夫です！今取り組んでいる課題も持ってきてください。分からないところを一緒に整理しましょう！", "2026-05-13 21:00:00+09")
    # --- 7.0③ GitHub(開催5/16): 会場変更(開催前, サバリ) + 開催後の感想(別ユーザー)
    addc(pn, "h3", sab,  "本日の会場は%sから貸会議室Aに変更になりました。本文の場所も更新したので確認をお願いします！" % venue(pn, False).split("（")[0], "2026-05-16 12:00:00+09")
    addc(pn, "h3", s[2], "GitHubの操作で止まっていたところを相談できて助かりました。ありがとうございました！", "2026-05-16 19:30:00+09")
    # --- 7.0④ issue(開催5/30): 欠席連絡(開催前のみ、参加後コメントは付けない)
    addc(pn, "h4", s[3], "参加予定でしたが、予定が変わってしまったため欠席します。すみません！", "2026-05-30 15:30:00+09")
    # --- 7.5② GitHub復習(開催10/15): 次の講座への希望(開催後)
    addc(pn, "k2", all_students[0], "次回、ブランチを分けて作業するときの流れも確認できると嬉しいです！", "2026-10-15 19:30:00+09")

# ---- 既読（代表ユーザー, 未読/既読が分かるよう）----
ks_reads = []  # (notice_id, user, at)
def addr(pn, slot, u, at):
    ck(u, pn)
    ks_reads.append((ks_nid[(pn, slot)], u, at))

# POSSE① を代表に設定（group60=7.0, group61=7.5）
# 7.0①(h1 投稿5/11): user4=既読 / user5=未読(行なし)
addr(1, "h1", 4, "2026-05-11 19:00:00+09")
# 7.5①(k1 投稿10/6): user6=既読 / user7=未読
addr(1, "k1", 6, "2026-10-06 19:30:00+09")
# 7.5③(k3 投稿10/19 09:00, 開催10/19 17:30): user8=既読(投稿後, 基準日内)
addr(1, "k3", 8, "2026-10-19 10:00:00+09")
# POSSE②③ にも少量の既読（権限内）
addr(2, "k1", 24, "2026-10-06 20:00:00+09")
addr(3, "k1", 44, "2026-10-06 20:30:00+09")
addr(3, "k3", 45, "2026-10-19 12:00:00+09")

# コメント者はその時点で元のお知らせを既読（コメントより前。本部/サバリ投稿者は除く＝ロール閲覧）。
read_keys = set((n, u) for (n, u, _a) in ks_reads)
def ensure_read(nid_, u, at):
    if (nid_, u) in read_keys:
        return
    read_keys.add((nid_, u))
    ks_reads.append((nid_, u, at))
for nid_, au, body, created in ks_comments:
    if au in SABARI or au in HONBU:
        continue  # サバリ/本部投稿者はロールで閲覧（既読行は作らない）
    # コメント時刻の少し前を既読に
    import datetime as _dt
    dt = _dt.datetime.strptime(created[:19], "%Y-%m-%d %H:%M:%S") - _dt.timedelta(minutes=30)
    ensure_read(nid_, au, dt.strftime("%Y-%m-%d %H:%M:%S") + "+09")

# =====================================================================
# 書き出し（MU + 横もく + HarborS + POSSEフェス + 課題サポート）
# =====================================================================
def mu_notice6(r):  # mu.notices は (id,title,body,g,author,created,slot,p)
    return (r[0], r[1], r[2], r[3], r[4], r[5])

def write_notices():
    lines = ["--",
             "-- お知らせ（MU=1-18 / 横もく=19-24 / HarborS=25-28 / POSSEフェス=29-34 / 課題サポート=35-55）。",
             "-- 生成: gen_notices_kadai_2026.py（全chainを再生成。idempotent）。",
             "-- 課題サポート: author=自POSSEサバリ(can_post=true), role_id=1(サバリとして投稿), show_in_group=true。",
             "--",
             "insert into public.notices (id, title, body, show_in_group, group_id, author_id, role_id, created_at, updated_at) values"]
    rows = []
    for r in mu.notices:
        n_id, title, body, g, author, created = mu_notice6(r)
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')" % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in yk.yk_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')" % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in hb.hb_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')" % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in pf.pf_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')" % (n_id, esc(title), body, g, uid(author), created, created))
    for n_id, title, body, g, author, created in ks_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 1, '%s', '%s')" % (n_id, esc(title), body, g, uid(author), created, created))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
    (SEEDS / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_tasks():
    # 課題サポートはタスクなし。既存(MU1-12/横もく13-16/フェス17-21)を維持。
    lines = ["--",
             "-- タスク（MU=1-12 / 横もく=13-16 / POSSEフェス=17-21）。HarborS・課題サポートはタスクなし。",
             "--",
             "insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values"]
    rows = []
    for t_id, n_id, title, body, due, form_url, required, key in mu.tasks:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)" % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in yk.yk_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)" % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in pf.pf_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)" % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
    (SEEDS / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_comments():
    lines = ["--",
             "-- コメント（MU + 横もく + HarborS + POSSEフェス + 課題サポート）。author は対象グループ閲覧者またはサバリ/本部。",
             "-- 課題サポート: サバリ回答は質問より後。会場変更は開催前(本文も変更後に更新)。感想は開催後。",
             "--",
             "insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values"]
    rows = []
    src = list(mu.comments) + list(yk.yk_comments) + list(hb.hb_comments) + list(pf.pf_comments) + list(ks_comments)
    for n_id, author, body, created in src:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_reads():
    lines = ["--",
             "-- 既読（MU + 横もく + HarborS + POSSEフェス + 課題サポート）。user は対象グループのメンバー。投稿後〜基準日2026-10-19以内。",
             "-- 課題サポート代表(POSSE①): user04=7.0①既読/user05=未読, user06=7.5①既読/user07=未読, user08=7.5③既読。",
             "--",
             "insert into public.notice_reads (notice_id, user_id, read_at) values"]
    rows = []
    src = list(mu.reads) + list(yk.yk_reads) + list(hb.hb_reads) + list(pf.pf_reads) + list(ks_reads)
    for n_id, u, at in src:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_subs():
    lines = ["--",
             "-- 提出（MU + 横もく + POSSEフェス）。HarborS・課題サポートはタスクなしのため提出なし。",
             "--",
             "insert into public.task_submissions (task_id, user_id, submitted_at) values"]
    rows = []
    src = list(mu.subs) + list(yk.yk_subs) + list(pf.pf_subs)
    for t_id, u, at in src:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

write_notices(); write_tasks(); write_comments(); write_reads(); write_subs()
print("KS notices=%d comments=%d reads=%d (tasks=0 subs=0)" % (len(ks_notice_rows), len(ks_comments), len(ks_reads)))
print("KS notice ids:", [r[0] for r in ks_notice_rows])
