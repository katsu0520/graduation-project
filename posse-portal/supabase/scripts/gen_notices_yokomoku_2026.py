#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
横もく（前期=group14 archived, 後期=group15 active）の
notices / tasks / notice_comments / notice_reads / task_submissions を生成する。

熱中MUのデータ（gen_notices_mu_2026.py が作る notice1-18 / task1-12 等）を維持するため、
本スクリプトは MU ジェネレータを import して MU 行を取得し、
その続き番号で横もく行を採番し、両者を結合して seed ファイルを書き出す。
→ 本スクリプトを実行すれば「熱中MU + 横もく」が整合的に再生成される（決定的・idempotent）。

対象グループ（08_groups.sql）:
  14 横もく_前期_2026 (archived=true,  2026-05-03〜2026-10-04)
  15 横もく_後期_2026 (archived=false, 2026-10-04〜2027-02-14)
閲覧=熱中メンバー(1-60)+指定編集者(熱中サバリ, 1-60に内包) / 投稿=本部ロールのみ。
基準日 2026-10-19。未来(10-19超)の既読・コメント・提出は作らない。
"""
import sys
from pathlib import Path

sys.path.insert(0, "supabase/scripts")
import gen_notices_mu_2026 as mu  # import時にMUのseedも再生成される

SEEDS = Path("supabase/seeds")
uid = mu.uid
esc = mu.esc

# 横もくグループ
G_ZEN = 14  # 前期(archived)
G_KOU = 15  # 後期(active)
HONBU_AUTHOR = 1  # 投稿本部（熱中①本部・全グループ投稿可）
YK_MEMBERS = set(range(1, 61))  # 熱中メンバー(1-60)
HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}

def form(path):
    return "https://example.com/forms/%s" % path
def meet():
    return "https://example.com/yokomoku/room"

# ---- 本文テンプレート ----
# 前期①: 予定入力のお願い
BODY_Z1 = (
    "【今週の横もく｜予定入力のお願い】\\n"
    "こんにちは！今週の横もくを調整したいので、参加できる日時の入力をお願いします🙌\\n\\n"
    "■お願いしたいこと\\n"
    "・今週の横もくの参加可能な日時を入力してください\\n"
    "・参加できない場合も「参加不可」で回答してください\\n"
    "・途中参加・途中退出の希望も入力できます\\n\\n"
    "■今回やる予定の内容\\n"
    "進捗共有と、カリキュラムの疑問点の整理を行う予定です📚\\n\\n"
    "■回答期限\\n2026/9/8(火) 23:59 まで\\n\\n"
    "■予定入力フォーム\\n%s\\n\\n"
    "■このあとの流れ\\n日時が確定したら、このグループで開催日時と内容を改めて案内します！\\n\\n"
    "■連絡方法\\n質問や相談があれば、このお知らせのコメント欄に気軽にどうぞ💬"
    % form("yokomoku/zenki/yotei")
)
# 前期②: 開催日時と内容
BODY_Z2 = (
    "【今週の横もく｜開催日時と内容のお知らせ】\\n"
    "予定入力ありがとうございました！今週の横もくの開催が決まりました🎉\\n\\n"
    "■開催日時\\n2026/9/10(木) 20:00〜22:00\\n\\n"
    "■参加先（オンライン）\\n%s\\n\\n"
    "■今日の内容\\n進捗共有・もくもく作業・疑問点の相談を行います。\\n\\n"
    "■事前準備\\n"
    "・各自、取り組みたいカリキュラムを用意してください\\n"
    "・詰まっている箇所や聞きたいことがあれば整理しておきましょう\\n\\n"
    "■タイムテーブル（例）\\n"
    "20:00〜20:10\u3000近況・進捗共有\\n"
    "20:10〜21:40\u3000もくもく作業・相談\\n"
    "21:40〜22:00\u3000取り組んだことと次の目標の共有\\n\\n"
    "■連絡方法\\n遅刻・欠席・途中退出は、このお知らせのコメント欄に連絡してください。\\n"
    "※予定入力フォームの再回答は不要です🙆"
    % meet()
)
# 前期③: 振り返り
BODY_Z3 = (
    "【横もくの振り返りをお願いします！】\\n"
    "今日の横もくへの参加、ありがとうございました🙌\\n"
    "よかったら今日の振り返りを残してください！\\n\\n"
    "■振り返りで書いてほしいこと\\n"
    "・取り組んだこと\\n・分かったこと\\n・次に進めたいこと\\n\\n"
    "■振り返りフォーム\\n%s\\n\\n"
    "■回答期限\\n2026/9/12(土) 23:59 まで\\n\\n"
    "■対象\\n今日参加した人が対象です。欠席した人はこの回の振り返り回答は不要です🙆\\n\\n"
    "■連絡方法\\n解決しなかった疑問は、このお知らせのコメント欄でも相談できます💬"
    % form("yokomoku/zenki/furikaeri")
)
# 後期①: 後期初回 予定入力
BODY_K1 = (
    "【後期の横もく｜初回の予定入力をお願いします】\\n"
    "こんにちは！今週から後期の横もくがスタートします🎉\\n"
    "横もくは、進捗を共有しながらみんなで一緒に学習する場です。初めての人も気軽に参加してください！\\n\\n"
    "■お願いしたいこと\\n"
    "・初回の参加可能な日時を入力してください\\n"
    "・参加できない場合も回答してください\\n"
    "・相談したいことや取り組みたい内容も入力できます\\n\\n"
    "■回答期限\\n2026/10/8(木) 23:59 まで\\n\\n"
    "■予定入力フォーム\\n%s\\n\\n"
    "■連絡方法\\n分からないことがあれば、このお知らせのコメント欄で質問してください💬"
    % form("yokomoku/kouki/yotei")
)
# 後期②: 初回開催 自己紹介
BODY_K2 = (
    "【初回横もく｜自己紹介とカリキュラムを進めよう！】\\n"
    "いよいよ後期初回の横もくです！自己紹介をしてから、各自のカリキュラムを進めていきましょう😊\\n\\n"
    "■開催日時\\n2026/10/13(火) 20:00〜22:00\\n\\n"
    "■参加先（オンライン）\\n%s\\n\\n"
    "■今日の内容\\n自己紹介と、いま取り組んでいる内容の共有をしてから、各自のカリキュラムを進めます。\\n"
    "分からないことを相談しやすい雰囲気でやるので、安心してください🙆\\n\\n"
    "■事前準備\\n"
    "・PCと開発環境を用意してください\\n"
    "・取り組むカリキュラムを決めておきましょう\\n"
    "・初学者の人も、まだ質問がまとまっていない人も大歓迎です！\\n\\n"
    "■タイムテーブル（例）\\n"
    "20:00〜20:20\u3000自己紹介・進捗共有\\n"
    "20:20〜21:40\u3000もくもく作業・相談\\n"
    "21:40〜22:00\u3000今日できたこと・次の目標の共有\\n\\n"
    "■連絡方法\\n遅刻・欠席・途中退出は、このお知らせのコメント欄に連絡してください。"
    % meet()
)
# 後期③: 初回振り返り
BODY_K3 = (
    "【初回横もく｜振り返りと次回に向けた相談】\\n"
    "初回の横もくへの参加、ありがとうございました🙌\\n"
    "次回をもっと良くするために、振り返りと相談を募集します！\\n\\n"
    "■振り返りで書いてほしいこと\\n"
    "・取り組んだこと\\n・困ったこと\\n・次にやりたいこと\\n\\n"
    "■次回へのリクエスト\\n次回扱ってほしいテーマがあれば、ぜひ教えてください📝\\n\\n"
    "■振り返りフォーム\\n%s\\n\\n"
    "■回答期限\\n2026/10/21(水) 23:59 まで\\n\\n"
    "■対象\\n今日参加した人が対象です。欠席した人は振り返り回答は不要です🙆\\n\\n"
    "■連絡方法\\n相談はフォームだけでなく、このお知らせのコメント欄でもOKです💬"
    % form("yokomoku/kouki/furikaeri")
)

# notice定義: (slot, title, body, group, 投稿日時)
YK_NOTICES = [
    ("z1", "今週の横もく｜予定入力のお願い",            BODY_Z1, G_ZEN, "2026-09-07 12:00:00+09"),
    ("z2", "今週の横もく｜開催日時と内容のお知らせ",    BODY_Z2, G_ZEN, "2026-09-09 12:00:00+09"),
    ("z3", "横もくの振り返りをお願いします！",          BODY_Z3, G_ZEN, "2026-09-10 22:15:00+09"),
    ("k1", "後期の横もく｜初回の予定入力をお願いします", BODY_K1, G_KOU, "2026-10-06 12:00:00+09"),
    ("k2", "初回横もく｜自己紹介とカリキュラムを進めよう！", BODY_K2, G_KOU, "2026-10-09 12:00:00+09"),
    ("k3", "初回横もく｜振り返りと次回に向けた相談",    BODY_K3, G_KOU, "2026-10-13 22:15:00+09"),
]

# ---- 採番: MUの続きから ----
notice_start = max(n[0] for n in mu.notices) + 1  # 19
task_start = max(t[0] for t in mu.tasks) + 1       # 13

yk_notice_rows = []   # (id, title, body, group, author, created)
yk_notice_id = {}     # slot -> id
nid = notice_start
for slot, title, body, g, created in YK_NOTICES:
    yk_notice_rows.append((nid, title, body, g, HONBU_AUTHOR, created))
    yk_notice_id[slot] = nid
    nid += 1

# tasks: (slot, title, body, due, formpath, required)
YK_TASK_DEFS = [
    ("z1", "今週の横もくの参加可能日時を入力する",
     "今週の横もくの参加可能な日時を、予定入力フォームから入力してください。参加できない場合も「参加不可」で回答してください。",
     "2026-09-08 23:59:00+09", "yokomoku/zenki/yotei", True),
    ("z3", "横もくの振り返りを回答する",
     "今週の横もくの振り返りを、振り返りフォームから回答してください。今回参加した人が対象です。欠席者は回答不要です。",
     "2026-09-12 23:59:00+09", "yokomoku/zenki/furikaeri", False),
    ("k1", "後期初回の横もくの参加可能日時を入力する",
     "後期初回の横もくの参加可能な日時を、予定入力フォームから入力してください。参加できない場合も回答してください。",
     "2026-10-08 23:59:00+09", "yokomoku/kouki/yotei", True),
    ("k3", "初回横もくの振り返りを回答する",
     "初回横もくの振り返りを、振り返りフォームから回答してください。今回参加した人が対象です。欠席者は回答不要です。",
     "2026-10-21 23:59:00+09", "yokomoku/kouki/furikaeri", False),
]
yk_task_rows = []     # (id, notice_id, title, body, due, form_url, required)
yk_task_id = {}       # slot -> task_id
tid = task_start
for slot, title, body, due, formpath, required in YK_TASK_DEFS:
    yk_task_rows.append((tid, yk_notice_id[slot], title, body, due, form(formpath), required))
    yk_task_id[slot] = tid
    tid += 1

# ---- コメント ----
# 投稿者は横もくメンバー(1-60)の一般学生、本部回答は user1(本部)。
# 学生(一般)= ロールなし。熱中サバリ(1,2,3,21,22,23,41,42,43)/本部は避け、一般学生を使う。
STU = [u for u in range(4, 21)] + [24, 25, 26, 27] + [44, 45, 46, 47]  # ①一般中心＋②③少々
def ck(u):
    assert u in YK_MEMBERS or u in HONBU, "comment author %d 閲覧不可" % u
yk_comments = []  # (notice_id, author, body, created)
def addc(slot, author, body, created):
    ck(author)
    yk_comments.append((yk_notice_id[slot], author, body, created))

# 前期グループ(z1,z2,z3): 6件
# z1(予定入力 09-07投稿): 途中参加の相談→本部回答 / 取り組む内容の質問→本部回答
addc("z1", 5,  "授業があるため、20時30分ごろから参加しても大丈夫ですか？", "2026-09-07 15:00:00+09")
addc("z1", 1,  "大丈夫です！入室したら、そのまま作業に合流してください🙌", "2026-09-07 16:10:00+09")  # 本部
addc("z1", 6,  "前の課題がまだ終わっていないのですが、自分の進捗に合わせて進めても大丈夫ですか？", "2026-09-08 10:00:00+09")
addc("z1", 1,  "もちろんです！今取り組んでいる課題を持ってきてください。困っているところも一緒に整理しましょう！", "2026-09-08 11:30:00+09")  # 本部
# z2(開催案内 09-09投稿, 開催09-10 20:00): 欠席連絡(開催前)
addc("z2", 7,  "予定が重なってしまったため、今回は欠席します。次回は参加したいです！", "2026-09-10 18:00:00+09")
# z3(振り返り 09-10 22:15投稿): 感想(開催後)
addc("z3", 8,  "一人だと止まっていたところを相談できて、先に進めました。ありがとうございました！", "2026-09-10 23:00:00+09")

# 後期グループ(k1,k2,k3): 5件
# k1(後期予定入力 10-06投稿): 取り組む内容の質問→本部回答
addc("k1", 10, "まだ何から進めればいいか迷っているのですが、参加しても大丈夫ですか？", "2026-10-06 14:00:00+09")
addc("k1", 1,  "大丈夫です！一緒に何から進めるか整理するところからやりましょう😊", "2026-10-06 15:20:00+09")  # 本部
# k2(初回開催 10-09投稿, 開催10-13 20:00): 欠席連絡(開催前)
addc("k2", 12, "この日は予定があるため欠席します。次回は必ず参加します！", "2026-10-13 12:00:00+09")
# k3(初回振り返り 10-13 22:15投稿): 感想(開催後) / 次回への希望
addc("k3", 13, "初めてでしたが、相談しながら進められて楽しかったです。ありがとうございました！", "2026-10-13 23:10:00+09")
addc("k3", 14, "次回はGitの使い方を扱ってもらえると嬉しいです！", "2026-10-14 10:00:00+09")

# ---- 既読・提出: 代表ユーザーで6状態（前期=g14, 後期=g15）----
# 横もくタスク: z1=task13(必須,due09-08) z3=task14(任意,due09-12)
#               k1=task15(必須,due10-08) k3=task16(任意,due10-21=基準日より後)
yk_reads = []  # (notice_id, user, at)
yk_subs = []   # (task_id, user, at)
def addr(slot, u, at):
    ck(u)
    yk_reads.append((yk_notice_id[slot], u, at))
def adds(slot, u, at):
    ck(u)
    yk_subs.append((yk_task_id[slot], u, at))

# 代表6状態（横もくメンバーの一般学生で割当）:
# user04: 期限内に提出済みの予定入力タスク -> z1 既読 + z1 提出(期限09-08内)
addr("z1", 4, "2026-09-07 13:00:00+09"); adds("z1", 4, "2026-09-08 10:00:00+09")
# user05: 既読だが未提出の予定入力タスク   -> z1 既読 / 提出なし
addr("z1", 5, "2026-09-07 14:00:00+09")
# user06: 期限超過かつ未提出の必須タスク   -> k1 既読 / 提出なし(k1 due10-08<基準日)
addr("k1", 6, "2026-10-06 13:30:00+09")
# user07: 期限前かつ提出済みの振り返りタスク-> k3 既読 + k3 提出(due10-21, 開催後10-13提出)
addr("k3", 7, "2026-10-13 22:30:00+09"); adds("k3", 7, "2026-10-14 20:00:00+09")
# user08: 期限前かつ未提出の振り返りタスク -> k3 既読 / 提出なし
addr("k3", 8, "2026-10-13 22:40:00+09")
# user09: 未読のお知らせ -> 既読行を一切作らない（横もくのどのnoticeにも）
# （user09 はコメントも既読も作らない）

# 補足の自然な既読・提出（権限内, 投稿後, 10-19以内）
# z1 予定入力(必須)の提出を数名（期限内）
addr("z1", 10, "2026-09-07 15:30:00+09"); adds("z1", 10, "2026-09-08 09:00:00+09")
addr("z1", 11, "2026-09-07 16:00:00+09"); adds("z1", 11, "2026-09-08 21:00:00+09")
# z3 振り返り(任意)の提出は「参加した人」のみ。user08は欠席コメントなし→提出可
addr("z3", 10, "2026-09-10 22:30:00+09"); adds("z3", 10, "2026-09-11 20:00:00+09")
# k1 後期予定入力(必須)提出（期限10-08内）
addr("k1", 13, "2026-10-06 13:00:00+09"); adds("k1", 13, "2026-10-07 19:00:00+09")
addr("k1", 14, "2026-10-06 14:30:00+09"); adds("k1", 14, "2026-10-08 22:00:00+09")
# k3 初回振り返り(任意)提出（開催10-13後, 10-19以内）。参加者 user13,14（欠席コメントは user12 なので回避）
addr("k3", 13, "2026-10-13 22:35:00+09"); adds("k3", 13, "2026-10-15 09:00:00+09")

# 既読のみ（開催案内 z2/k2 など、タスクなしでも既読）
addr("z2", 4, "2026-09-09 13:00:00+09")
addr("k2", 7, "2026-10-09 13:00:00+09")

# =====================================================================
# 結合して書き出し（MU行 + 横もく行）
# =====================================================================
def write_notices():
    lines = ["--",
             "-- お知らせ（熱中MU=id1-18 / 横もく=id19-24）。",
             "-- 熱中MUは gen_notices_mu_2026.py、横もくは gen_notices_yokomoku_2026.py が生成。",
             "-- 本ファイルは gen_notices_yokomoku_2026.py の実行で両方まとめて再生成される。",
             "--",
             "insert into public.notices (id, title, body, show_in_group, group_id, author_id, role_id, created_at, updated_at) values"]
    rows = []
    # MU（role_id=2固定、show_in_group=true）
    for n_id, title, body, g, author, created, slot, p in mu.notices:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    # 横もく（role_id=2 本部投稿、show_in_group=true）
    for n_id, title, body, g, author, created in yk_notice_rows:
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
    (SEEDS / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_tasks():
    lines = ["--",
             "-- タスク（熱中MU=id1-12 / 横もく=id13-16）。due_at はお知らせ本文の期限と一致。",
             "-- 横もく: 前期①(予定入力,必須)/前期③(振り返り,任意)/後期①(予定入力,必須)/後期③(振り返り,任意)。",
             "-- 振り返りは任意（参加者のみ対象のためグループ全員必須にしない）。",
             "--",
             "insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values"]
    rows = []
    for t_id, n_id, title, body, due, form_url, required, key in mu.tasks:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in yk_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
    (SEEDS / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_comments():
    lines = ["--",
             "-- コメント（熱中MU + 横もく）。author は対象グループのメンバーまたは本部。",
             "-- 本部(user1等)の回答は質問より後の日時。遅刻/欠席は開催前〜中、感想は開催後。",
             "--",
             "insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values"]
    rows = []
    for n_id, author, body, created in mu.comments:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    for n_id, author, body, created in yk_comments:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_reads():
    lines = ["--",
             "-- 既読（熱中MU + 横もく）。user は対象グループのメンバー。read_at は投稿後〜基準日2026-10-19以内。",
             "-- 横もく代表(前期g14/後期g15): user04=予定入力提出済 / user05=予定入力既読未提出 /",
             "--   user06=必須期限超過未提出 / user07=振り返り期限前提出済 / user08=振り返り期限前未提出 / user09=未読(行なし)",
             "--",
             "insert into public.notice_reads (notice_id, user_id, read_at) values"]
    rows = []
    for n_id, u, at in mu.reads:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    for n_id, u, at in yk_reads:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_subs():
    lines = ["--",
             "-- 提出（熱中MU + 横もく）。user は対象グループのメンバー。submitted_at はタスク公開後〜基準日2026-10-19以内。",
             "-- 横もくの振り返り提出は開催終了後、かつ参加した想定のユーザーのみ（欠席コメント者には付けない）。",
             "--",
             "insert into public.task_submissions (task_id, user_id, submitted_at) values"]
    rows = []
    for t_id, u, at in mu.subs:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    for t_id, u, at in yk_subs:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

write_notices()
write_tasks()
write_comments()
write_reads()
write_subs()

print("MU: notices=%d tasks=%d comments=%d reads=%d subs=%d"
      % (len(mu.notices), len(mu.tasks), len(mu.comments), len(mu.reads), len(mu.subs)))
print("YK: notices=%d tasks=%d comments=%d reads=%d subs=%d"
      % (len(yk_notice_rows), len(yk_task_rows), len(yk_comments), len(yk_reads), len(yk_subs)))
print("YK notice ids:", [r[0] for r in yk_notice_rows], " task ids:", [r[0] for r in yk_task_rows])
