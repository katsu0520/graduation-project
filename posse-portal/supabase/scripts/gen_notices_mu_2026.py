#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
熱中①②③MU（前期=group4/6/8, 後期=group5/7/9）の
notices / tasks / notice_comments / notice_reads / task_submissions を生成する。

- 投稿は本部ロール（author は各POSSEの本部: ①1 ②21 ③41, role_id=2）。
- 閲覧者＝対象MUグループのメンバー（09_user_groups.sql: ①1-20 ②21-40 ③41-60）または本部。
- 基準日 2026-10-19。未来(10-19超)の既読・コメント・提出は作らない。
- 前期②(フェーズ末テスト)・後期①(キックオフ)はタスクなし。

出力ファイル（熱中MUのみ。他グループのデータは生成しない）:
  10_notices.sql / 14_tasks.sql / 12_notice_comments.sql
  13_notice_reads.sql / 15_task_submissions.sql
"""
from pathlib import Path

SEEDS = Path("supabase/seeds")

# POSSE定義: (POSSE番号, 前期group, 後期group, 本部author, メンバー範囲)
POSSE = [
    (1, 4, 5, 1,  range(1, 21)),
    (2, 6, 7, 21, range(21, 41)),
    (3, 8, 9, 41, range(41, 61)),
]

def uid(n):
    return "'00000000-0000-0000-0000-0000000000%02d'" % n

def esc(s):
    return s.replace("'", "''")

# ---- 本文テンプレート（{p}=POSSE番号, {zoom}=POSSE別Zoom, {all}=全体Zoom） --------
ZOOM_ALL = "https://example.com/posse/zoom/all"
def zoom(p):
    return "https://example.com/posse/zoom/%d" % p
def form(path):
    return "https://example.com/forms/%s" % path
def slide(path):
    return "https://example.com/slides/%s" % path

# 前期① 先輩LT・交流会
def body_zenki1(p):
    return (
        "【今週のMUのお知らせ】\\n"
        "こんばんは！今日は先輩LT・交流会です🔥\\n"
        "先輩のリアルな経験を聞ける貴重な回なので、ぜひ楽しみながら参加してください！\\n\\n"
        "■開催日時\\n2026/9/7(月) 19:30〜22:30\\n\\n"
        "■集合先Zoom\\n最初は全POSSE共通のZoomに集合してください。\\n"
        "全体Zoom：%s\\n途中からPOSSE%dのZoomへ移動します：%s\\n\\n"
        "■今日のテーマ\\n先輩LT＆交流会（これからの熱中タームの過ごし方のヒントを得る回です）\\n\\n"
        "■タイムテーブル\\n"
        "19:30〜19:35\u3000集合\\n"
        "19:35〜19:50\u3000本部からのお知らせ\\n"
        "19:50〜20:35\u3000先輩LT\\n"
        "20:35〜21:15\u3000交流会\\n"
        "21:15〜21:20\u3000各POSSEのZoomへ移動\\n"
        "21:20〜22:00\u3000各局からのお知らせ\\n"
        "22:00〜22:15\u3000今週の振り返り\\n"
        "22:15〜22:30\u3000ブラシスタイム\\n\\n"
        "■事前準備\\nカメラオンで参加できるようにしておいてください。音声のテストもお願いします🙌\\n\\n"
        "■振り返り・回答のお願い\\n交流会のあとに感想フォームを共有します。期限までに回答をお願いします！\\n"
        "感想フォーム：%s\\n\\n"
        "■遅刻・欠席などの連絡\\n遅刻・欠席・途中退出・ビデオオフが必要なときは、このお知らせのコメント欄に連絡してください。\\n\\n"
        "■終了後のスライド共有\\n当日使用したスライドは終了後にこのお知らせで共有します📎"
        % (ZOOM_ALL, p, zoom(p), form("mu/%d/zenki1-kansou" % p))
    )

# 前期② フェーズ末テスト（タスクなし）
def body_zenki2(p):
    return (
        "【今週のMUのお知らせ】\\n"
        "こんばんは！今日はフェーズ末テストです📝\\n"
        "これまで学んだ内容の理解度を確認する回です。落ち着いて取り組みましょう！\\n\\n"
        "■開催日時\\n2026/9/14(月) 19:30〜22:30\\n\\n"
        "■集合先Zoom\\n今日は最初から自分のPOSSE%dのZoomに集合してください。\\n"
        "POSSE%d Zoom：%s\\n\\n"
        "■今日のテーマ\\nフェーズ末テスト（これまでのカリキュラムの理解度確認）\\n\\n"
        "■タイムテーブル\\n"
        "19:30〜19:35\u3000集合\\n"
        "19:35〜21:30\u3000フェーズ末テスト\\n"
        "21:30〜22:00\u3000各局からのお知らせ\\n"
        "22:00〜22:15\u3000横もくごとの振り返り\\n"
        "22:15〜22:30\u3000ブラシスタイム\\n\\n"
        "■事前準備\\nテスト範囲をもう一度見直しておきましょう。静かに受けられる環境を用意してください。\\n\\n"
        "■振り返り・回答のお願い\\nテスト後、横もくごとのブレイクアウトルームで振り返りを行います。\\n\\n"
        "■遅刻・欠席などの連絡\\n遅刻・欠席・途中退出が必要なときは、このお知らせのコメント欄に連絡してください。\\n\\n"
        "■終了後のスライド共有\\n当日の案内スライドは終了後にこのお知らせで共有します📎"
        % (p, p, zoom(p))
    )

# 前期③ ワークシフト ワークショップ
def body_zenki3(p):
    return (
        "【今週のMUのお知らせ】\\n"
        "こんばんは！今日は「ワークシフト」のワークショップです👀\\n"
        "横もくのメンバーと一緒に、楽しみながら考えていきましょう！\\n\\n"
        "■開催日時\\n2026/9/28(月) 19:30〜22:30\\n\\n"
        "■集合先Zoom\\n今日は最初から自分のPOSSE%dのZoomに集合してください。\\n"
        "POSSE%d Zoom：%s\\n\\n"
        "■今日のテーマ\\nワークシフトのワークショップ（これからの働き方を考える）\\n\\n"
        "■タイムテーブル\\n"
        "19:30〜19:35\u3000集合\\n"
        "19:35〜21:20\u3000ワークショップ（横もくごとのブレイクアウトルーム）\\n"
        "21:20〜21:50\u3000各局／JOBからのお知らせ\\n"
        "21:50〜22:05\u3000人格の振り返り\\n"
        "22:05〜22:30\u3000ブラシスタイム\\n\\n"
        "■事前準備\\n配布資料に軽く目を通しておくとスムーズです。\\n\\n"
        "■振り返り・回答のお願い\\nワークショップのあとに振り返りフォームを提出してください（必須）。\\n"
        "振り返りフォーム：%s\\n\\n"
        "■遅刻・欠席などの連絡\\n遅刻・欠席・途中退出が必要なときは、このお知らせのコメント欄に連絡してください。\\n\\n"
        "■終了後のスライド共有\\n当日のワークショップ資料は終了後にこのお知らせで共有します📎"
        % (p, p, zoom(p), form("mu/%d/zenki3-furikaeri" % p))
    )

# 後期① 初回MU・熱中タームキックオフ
def body_kouki1(p):
    return (
        "【熱中タームキックオフ・今週のMUのお知らせ】\\n"
        "こんばんは！いよいよ熱中ターム後期のスタートです🎉\\n"
        "新しく入ってきた仲間と既存メンバーの顔合わせの回です。気軽に交流していきましょう！\\n\\n"
        "■開催日時\\n2026/10/5(月) 19:30〜22:30\\n\\n"
        "■集合先Zoom\\n今日は自分のPOSSE%dのZoomに集合してください。\\n"
        "POSSE%d Zoom：%s\\n\\n"
        "■今日のテーマ\\n熱中タームキックオフ（活動説明＆顔合わせ）\\n\\n"
        "■タイムテーブル\\n"
        "19:30〜19:40\u3000集合・オリエンテーション\\n"
        "19:40〜20:20\u3000熱中タームの活動説明（MU・横もく・カリキュラムの進め方）\\n"
        "20:20〜21:00\u3000参加ルールの確認\\n"
        "21:00〜22:00\u3000POSSE内での自己紹介・交流\\n"
        "22:00〜22:30\u3000ブラシスタイム\\n\\n"
        "■事前準備（参加ルール）\\n"
        "・カメラは必ずオンにしてください📷\\n"
        "・Zoom表示名は「氏名（POSSE%d）」に設定してください\\n"
        "・静かに参加できる環境を用意してください\\n\\n"
        "■振り返り・回答のお願い\\n後日、初回MUの確認フォームを共有します。そちらで回答をお願いします。\\n\\n"
        "■遅刻・欠席などの連絡\\n遅刻・欠席・途中退出が必要なときは、このお知らせのコメント欄に連絡してください。\\n\\n"
        "■終了後のスライド共有\\n当日の説明スライドは終了後にこのお知らせで共有します📎"
        % (p, p, zoom(p), p)
    )

# 後期② 初回MUのスライド共有・フォーム回答のお願い（タスクC）
def body_kouki2(p):
    return (
        "【初回MUのスライド共有・フォーム回答のお願い】\\n"
        "昨日の初回MUへの参加、ありがとうございました🙌\\n"
        "当日の説明スライドを共有します。参加できなかった人もここで内容を確認できます！\\n\\n"
        "■当日の説明スライド\\n%s\\n\\n"
        "■欠席した新入生へ\\nやむを得ず参加できなかった新入生は、必ずスライドに目を通してください。\\n"
        "周囲のメンバーも、近くに欠席した人がいたら内容のフォローをお願いします🤝\\n\\n"
        "■確認フォームの回答のお願い\\n"
        "スライドを確認したら、初回MU確認フォームへの回答をお願いします（必須）。\\n"
        "確認フォーム：%s\\n\\n"
        "■回答期限\\n2026/10/11(土) 23:59 まで\\n\\n"
        "■質問について\\n分からないところがあれば、このお知らせのコメント欄で質問してください！"
        % (slide("mu/%d/kouki1-kickoff" % p), form("mu/%d/kouki2-kakunin" % p))
    )

# 後期③ 今週のMU・カリキュラムの進め方（タスクD）
def body_kouki3(p):
    return (
        "【今週のMUのお知らせ】\\n"
        "こんばんは！今日はカリキュラムの進め方を中心に扱います📚\\n"
        "つまずきやすいポイントや相談のしかたも共有するので、一緒に確認していきましょう！\\n\\n"
        "■開催日時\\n2026/10/19(月) 19:30〜22:30\\n\\n"
        "■集合先Zoom\\n今日は自分のPOSSE%dのZoomに集合してください。\\n"
        "POSSE%d Zoom：%s\\n\\n"
        "■今日のテーマ\\nカリキュラムの進め方と、困ったときの相談方法\\n\\n"
        "■タイムテーブル\\n"
        "19:30〜19:35\u3000集合\\n"
        "19:35〜20:20\u3000カリキュラムの進め方・相談のしかた\\n"
        "20:20〜21:10\u3000横もくでの進捗共有\\n"
        "21:10〜21:50\u3000各局からのお知らせ\\n"
        "21:50〜22:10\u3000今週の振り返り\\n"
        "22:10〜22:30\u3000ブラシスタイム\\n\\n"
        "■事前準備\\n今の自分の進捗と、詰まっている点をメモしておくと横もくでの共有がスムーズです。\\n\\n"
        "■振り返り・回答のお願い\\nMU終了後に、今週の振り返りフォームを提出してください（必須）。\\n"
        "振り返りフォーム：%s\\n\\n"
        "■遅刻・欠席などの連絡\\n遅刻・欠席・途中退出が必要なときは、このお知らせのコメント欄に連絡してください。\\n\\n"
        "■終了後のスライド共有\\n当日のスライドは終了後にこのお知らせで共有します📎"
        % (p, p, zoom(p), form("mu/%d/kouki3-furikaeri" % p))
    )

# notice定義: (slot, title, body_fn, 投稿日時, group=前期/後期, タスク有無キー)
# slotは 1..6 (前期①②③, 後期①②③)
NOTICE_DEFS = [
    ("z1", "先輩LT・交流会のお知らせ",            body_zenki1, "2026-09-07 13:00:00+09", "zen"),
    ("z2", "フェーズ末テストのお知らせ",          body_zenki2, "2026-09-14 13:00:00+09", "zen"),
    ("z3", "ワークシフトのワークショップ",        body_zenki3, "2026-09-28 13:00:00+09", "zen"),
    ("k1", "初回MU・熱中タームキックオフ",        body_kouki1, "2026-10-05 13:00:00+09", "kou"),
    ("k2", "初回MUのスライド共有・フォーム回答のお願い", body_kouki2, "2026-10-06 18:00:00+09", "kou"),
    ("k3", "今週のMU・カリキュラムの進め方",      body_kouki3, "2026-10-19 13:00:00+09", "kou"),
]

# ---- notice / task の id採番と生成 ----
notices = []   # (id, title, body, group_id, author, created, slot, p)
notice_id_of = {}  # (p, slot) -> notice_id
nid = 1
for p, g_zen, g_kou, author, members in POSSE:
    for slot, title, bodyfn, created, phase in NOTICE_DEFS:
        g = g_zen if phase == "zen" else g_kou
        body = bodyfn(p)
        notices.append((nid, title, body, g, author, created, slot, p))
        notice_id_of[(p, slot)] = nid
        nid += 1

# tasks: (task_id, (p,slot), title, body, due, form, required)
TASK_DEFS = [
    ("z1", "先輩LT・交流会の感想を回答する",
     "先輩LT・交流会の感想を感想フォームから回答してください。今後の活動の参考にします。",
     "2026-09-08 23:59:00+09", "zenki1-kansou", False),
    ("z3", "ワークショップの振り返りを提出する",
     "ワークシフトのワークショップの振り返りを、振り返りフォームから提出してください。",
     "2026-09-29 23:59:00+09", "zenki3-furikaeri", True),
    ("k2", "初回MUの確認フォームに回答する",
     "初回MUの説明スライドを確認したうえで、確認フォームに回答してください。欠席した人もスライド確認後に回答をお願いします。",
     "2026-10-11 23:59:00+09", "kouki2-kakunin", True),
    ("k3", "今週のMUの振り返りを提出する",
     "今週のMU（カリキュラムの進め方）の振り返りを、振り返りフォームから提出してください。MU終了後の提出で問題ありません。",
     "2026-10-21 23:59:00+09", "kouki3-furikaeri", True),
]
tasks = []     # (task_id, notice_id, title, body, due, form_url, required, (p,slot))
tid = 1
task_of = {}   # (p, slot) -> task_id
for p, g_zen, g_kou, author, members in POSSE:
    for slot, title, body, due, formpath, required in TASK_DEFS:
        n_id = notice_id_of[(p, slot)]
        tasks.append((tid, n_id, title, body, due, form("mu/%d/%s" % (p, formpath)), required, (p, slot)))
        task_of[(p, slot)] = tid
        tid += 1

# =====================================================================
# write 10_notices.sql
# =====================================================================
lines = []
lines.append("--")
lines.append("-- 熱中①②③MU のお知らせ（前期=group4/6/8, 後期=group5/7/9）。")
lines.append("-- author_id は各POSSEの本部(①1 ②21 ③41), role_id=2(本部として投稿)。show_in_group=true。")
lines.append("-- group_id は 08_groups.sql、本文の日時/Zoom/フォームはPOSSEごとに整合。")
lines.append("--")
lines.append("insert into public.notices (id, title, body, show_in_group, group_id, author_id, role_id, created_at, updated_at) values")
rows = []
for n_id, title, body, g, author, created, slot, p in notices:
    rows.append(
        "    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
        % (n_id, esc(title), body, g, uid(author), created, created)
    )
lines.append(",\n".join(rows) + ";")
lines.append("")
lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
(SEEDS / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# =====================================================================
# write 14_tasks.sql
# =====================================================================
lines = []
lines.append("--")
lines.append("-- 熱中MUのタスク。notice_id は 10_notices.sql。due_at はお知らせ本文の期限と一致。")
lines.append("-- 前期①(感想・任意)/前期③(振り返り・必須)/後期②(確認フォーム・必須)/後期③(振り返り・必須)。")
lines.append("-- 前期②(テスト)・後期①(キックオフ)はタスクなし。")
lines.append("--")
lines.append("insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values")
rows = []
for t_id, n_id, title, body, due, form_url, required, key in tasks:
    rows.append(
        "    (%d, %d, '%s', '%s', '%s', '%s', %s)"
        % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower())
    )
lines.append(",\n".join(rows) + ";")
lines.append("")
lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
(SEEDS / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# =====================================================================
# コメント / 既読 / 提出
# 閲覧者＝対象MUグループのメンバー（①1-20 ②21-40 ③41-60）または本部。
# コメント投稿者は一般メンバー（学生）中心。本部回答は質問より後の日時。
# 基準日 2026-10-19。未来(10-19超)の既読・コメント・提出は作らない。
# =====================================================================
# 各POSSEの学生（サバリ1-3等を除いた一般）と本部
def students_of(p):
    base = {1: 4, 2: 24, 3: 44}[p]  # ①4-20 ②24-40 ③44-60 を一般学生とみなす
    start = {1: 4, 2: 24, 3: 44}[p]
    end = {1: 20, 2: 40, 3: 60}[p]
    return list(range(start, end + 1))
HONBU_OF = {1: 1, 2: 21, 3: 41}

comments = []  # (notice_id, author, body, created)

# コメントのパターンを、各POSSEの各お知らせに分散配置する。
# slotごとのイベント時刻(開催19:30-22:30)を踏まえ、当日連絡は開催前〜開催中、
# 資料/感想は開催後、質問は投稿後〜当日。本部回答は質問の後。
# 前期は活動当時(9月)、後期は10月(10-19以前)。
def mkc(p, slot, author_idx, body, created):
    """author_idx: 学生リストのindex。負なら本部。"""
    students = students_of(p)
    author = HONBU_OF[p] if author_idx == "honbu" else students[author_idx]
    comments.append((notice_id_of[(p, slot)], author, body, created))

for p in (1, 2, 3):
    # 前期グループ(z1,z2,z3) = 4件: 遅刻(+本部回答) / 途中退出 / 資料確認
    # z1(先輩LT 09-07開催): 遅刻連絡 → 本部回答
    mkc(p, "z1", 0, "授業が長引くため、今日は20時ごろから参加します。よろしくお願いします！", "2026-09-07 18:40:00+09")
    mkc(p, "z1", "honbu", "了解です！入室したら、その時点の企画に合流してください🙌", "2026-09-07 19:05:00+09")
    # z2(フェーズ末テスト 09-14): 途中退出
    mkc(p, "z2", 2, "本日、予定があるため22時に退出します。よろしくお願いします！", "2026-09-14 19:20:00+09")
    # z3(ワークショップ 09-28): 資料確認(開催後)
    mkc(p, "z3", 3, "途中から参加したので、スライドを確認できて助かりました。ありがとうございます！", "2026-09-28 22:40:00+09")
    # 後期グループ(k1,k2,k3) = 5件: 参加方法質問(+本部回答) / フォーム質問(+本部回答) / 欠席連絡
    # k1(キックオフ 10-05): 参加方法の質問 → 本部回答
    mkc(p, "k1", 5, "Zoomの表示名はフルネームで大丈夫ですか？", "2026-10-05 18:30:00+09")
    mkc(p, "k1", "honbu", "はい！「氏名（POSSE%d）」の形でお願いします📷" % p, "2026-10-05 18:55:00+09")
    # k2(スライド共有 10-06): フォームの質問 → 本部回答
    mkc(p, "k2", 6, "初回MUを欠席した場合も、フォームは回答した方がいいですか？", "2026-10-06 19:30:00+09")
    mkc(p, "k2", "honbu", "はい！スライドを確認してから回答をお願いします。分からないところがあれば、ここで聞いてください！", "2026-10-06 20:10:00+09")
    # k3(今週のMU 10-19開催): 欠席連絡(開催前)
    mkc(p, "k3", 8, "体調不良のため今日は欠席します。振り返りフォームは期限内に提出します🙏", "2026-10-19 17:00:00+09")

# ---- 既読: 代表ユーザーで7状態を再現（POSSE①=group4/5で明示設計） ----
# 併せて他POSSEにも自然な既読を少量付与。基準日2026-10-19を超えない。
reads = []  # (notice_id, user, read_at)
subs = []   # (task_id, user, submitted_at)

def add_read(p, slot, u, read_at):
    reads.append((notice_id_of[(p, slot)], u, read_at))
def add_sub(p, slot, u, at):
    subs.append((task_of[(p, slot)], u, at))

# ---- POSSE① 代表ユーザー7状態 ----
# 状態1: お知らせ未読            -> user10 は既読行を一切作らない
# 対象タスク(①): z1=task1(任意,due09-08) z3=task2(必須,due09-29)
#                k2=task3(必須,due10-11) k3=task4(必須,due10-21=基準日より後)
# user04: 状態4 必須タスク提出済み       -> z3 既読 + z3 提出(期限内)
add_read(1, "z3", 4, "2026-09-28 19:05:00+09"); add_sub(1, "z3", 4, "2026-09-29 21:30:00+09")
# user05: 状態3 必須タスク期限超過・未提出 -> z3 既読 / 提出なし(due09-29<基準日)
add_read(1, "z3", 5, "2026-09-28 20:00:00+09")
# user06: 状態5 任意タスク未提出         -> z1 既読 / 提出なし(z1は任意)
add_read(1, "z1", 6, "2026-09-07 19:40:00+09")
# user07: 状態7 期限前タスク提出済み     -> k3 既読 + k3 提出(due10-21, 10-19提出)
add_read(1, "k3", 7, "2026-10-19 18:00:00+09"); add_sub(1, "k3", 7, "2026-10-19 22:45:00+09")
# user08: 状態6 期限前タスク未提出       -> k3 既読 / 提出なし(期限前)
add_read(1, "k3", 8, "2026-10-19 19:10:00+09")
# user09: 状態2 お知らせ既読・タスク未提出 -> k1(タスクなし回) 既読 / 提出なし
add_read(1, "k1", 9, "2026-10-05 20:30:00+09")
# user10: 状態1 お知らせ未読 -> 既読行を一切作らない

# 補足の自然な既読・提出（①の他メンバー、投稿後〜10-19以内）
add_read(1, "z1", 11, "2026-09-07 20:05:00+09")
add_read(1, "k2", 13, "2026-10-06 21:00:00+09")
add_read(1, "z3", 14, "2026-09-28 19:30:00+09"); add_sub(1, "z3", 14, "2026-09-28 23:10:00+09")
add_read(1, "k2", 15, "2026-10-06 19:00:00+09"); add_sub(1, "k2", 15, "2026-10-08 12:00:00+09")

# ---- POSSE②③ にも自然な既読・提出を少量（権限内、10-19以内） ----
# ② (group6/7, 学生24-40)
add_read(2, "z1", 24, "2026-09-07 19:50:00+09"); add_sub(2, "z1", 24, "2026-09-08 20:00:00+09")  # 任意提出
add_read(2, "z3", 25, "2026-09-28 19:10:00+09"); add_sub(2, "z3", 25, "2026-09-29 20:00:00+09")  # 必須・期限内
add_read(2, "z3", 26, "2026-09-28 20:30:00+09")                                                    # 必須・未提出(超過)
add_read(2, "k3", 27, "2026-10-19 18:30:00+09"); add_sub(2, "k3", 27, "2026-10-19 23:00:00+09")  # 期限前・提出済
add_read(2, "k3", 28, "2026-10-19 19:00:00+09")                                                    # 期限前・未提出
add_read(2, "k2", 29, "2026-10-06 20:00:00+09"); add_sub(2, "k2", 29, "2026-10-09 10:00:00+09")  # 必須・期限内
# ③ (group8/9, 学生44-60)
add_read(3, "z1", 44, "2026-09-07 19:45:00+09")                                                    # 任意・未提出
add_read(3, "z3", 45, "2026-09-28 19:20:00+09"); add_sub(3, "z3", 45, "2026-09-29 21:00:00+09")  # 必須・期限内
add_read(3, "k2", 46, "2026-10-06 19:40:00+09"); add_sub(3, "k2", 46, "2026-10-07 18:00:00+09")  # 必須・期限内
add_read(3, "k3", 47, "2026-10-19 18:15:00+09"); add_sub(3, "k3", 47, "2026-10-19 22:50:00+09")  # 期限前・提出済
add_read(3, "k1", 48, "2026-10-05 20:00:00+09")                                                    # 既読のみ(タスクなし回)

# =====================================================================
# write 12_notice_comments.sql
# =====================================================================
lines = []
lines.append("--")
lines.append("-- 熱中MUのコメント。notice_id は 10_notices.sql、author_id は 04_profiles.sql。")
lines.append("-- コメント者は対象MUグループのメンバー（①4-20 ②24-40 ③44-60 の学生）または本部。")
lines.append("-- 本部(①1 ②21 ③41)の回答は、対象の質問より後の日時にしている。")
lines.append("-- 前期コメントは活動当時(9月)、後期は10月(基準日10-19以内)。")
lines.append("--")
lines.append("insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values")
rows = []
for n_id, author, body, created in comments:
    rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
lines.append(",\n".join(rows) + ";")
(SEEDS / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# =====================================================================
# write 13_notice_reads.sql
# =====================================================================
lines = []
lines.append("--")
lines.append("-- 熱中MUの既読。notice_id は 10_notices.sql、user_id は対象MUグループのメンバー。")
lines.append("-- read_at は投稿日時より後、かつ基準日 2026-10-19 を超えない。")
lines.append("-- POSSE①(group4/5)で代表ユーザーの7状態を再現（下記コメント参照）。")
lines.append("--   user04=必須提出済 / user05=必須期限超過未提出 / user06=任意未提出 /")
lines.append("--   user07=期限前提出済 / user08=期限前未提出 / user09=既読のみ未提出 / user10=未読(行なし)")
lines.append("--")
lines.append("insert into public.notice_reads (notice_id, user_id, read_at) values")
rows = []
for n_id, u, at in reads:
    rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
lines.append(",\n".join(rows) + ";")
(SEEDS / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# =====================================================================
# write 15_task_submissions.sql
# =====================================================================
lines = []
lines.append("--")
lines.append("-- 熱中MUの提出。task_id は 14_tasks.sql、user_id は対象MUグループのメンバー。")
lines.append("-- submitted_at はタスク公開(=お知らせ投稿)後、かつ基準日 2026-10-19 を超えない。")
lines.append("-- 期限前タスク(k3 due10-21)の提出も10-19以内で再現。")
lines.append("--")
lines.append("insert into public.task_submissions (task_id, user_id, submitted_at) values")
rows = []
for t_id, u, at in subs:
    rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
lines.append(",\n".join(rows) + ";")
(SEEDS / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

print("notices=%d tasks=%d comments=%d reads=%d subs=%d"
      % (len(notices), len(tasks), len(comments), len(reads), len(subs)))
