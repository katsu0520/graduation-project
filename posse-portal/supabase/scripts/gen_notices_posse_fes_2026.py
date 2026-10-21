#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
POSSEフェス（group22, 臨時, 全員閲覧, 投稿=本部, active, 掲載2026-09-24〜2026-10-24）の
お知らせ6件 / タスク5件 / コメント / 既読・提出 を生成する。開催日 2026-10-24、基準日 2026-10-19。

熱中MU・横もく・HarborS を維持するため、gen_notices_harbors_2026（内部で横もく・MUもimport）を
import して既存行を取得し、続き番号で POSSEフェス行を採番、全部を結合して書き出す。
→ 本スクリプト実行で「MU + 横もく + HarborS + POSSEフェス」が整合的に再生成される（idempotent）。

【仮設定の明記】
- 各お知らせの投稿日時・タスク期限は、掲載期間(2026-09-24〜2026-10-24)に合わせたシード用設定であり、
  実際のDiscord投稿日時の完全再現ではない。
- 投稿者は本部ユーザー(user01)に置換（実在の投稿者名は使わない）。
- 5タスクはいずれも基準日2026-10-19時点で期限終了済み（期限前タスクを作るための日付延長はしない）。
- 動画制作応募(お知らせ②)の提出は「6期生・7期生(=熱中生 user1-60)のうち応募希望者」のみ。
"""
import sys
from pathlib import Path
sys.path.insert(0, "supabase/scripts")
import gen_notices_harbors_2026 as hb  # MU+横もく+HarborS を再生成
yk = hb.yk
mu = hb.mu

SEEDS = Path("supabase/seeds")
uid = mu.uid
esc = mu.esc

G = 22
AUTHOR = 1   # 本部(user01)。POSSEフェスは投稿=本部。問い合わせ先=担当本部で一致。
MEMBERS = set(range(1, 81))           # 全員
NECCHU_6_7 = set(range(1, 61))        # 6期生・7期生(熱中生) = 動画応募の対象
HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}

def F(path):
    return "https://example.com/posse-fes/%s" % path

# ---- お知らせ本文（指示の原文を使用） ----
B1 = ("10/24（土）に、POSSEフェスを開催します！🎉\\n\\n"
 "今年のコンセプトは「POSSEが一つになる文化祭」！\\n\\n"
 "熱中ターム・結束ターム・アルムナイが集まり、学年やタームを超えて、それぞれの挑戦や想いに触れられる1日にしたいと思っています！\\n\\n"
 "当日は卒業制作の発表や熱中タームの企画、卒業生の送り出しなどを予定しています🙌\\n\\n"
 "■開催日\\n2026年10月24日（土）\\n\\n"
 "■お願い\\n参加人数を確認したいので、参加・不参加にかかわらず、全員フォームへの回答をお願いします！\\n"
 "現時点で予定が決まっていない場合は「未定」で回答してください。\\n\\n"
 "■回答期限\\n9/30（水）23:59\\n\\n"
 "■出欠フォーム\\n%s\\n\\n"
 "会場や集合時間などの詳細は、後日このグループでお知らせします！\\n"
 "みんなでPOSSEフェスをつくれるのを楽しみにしています🔥" % F("attendance"))

B2 = ("POSSEフェスの最初と最後を飾る、オープニング動画・クロージング動画を一緒につくってくれる人を募集します！🎬\\n\\n"
 "■募集対象\\n6期生・7期生\\n\\n"
 "■募集人数\\n・オープニング動画：1名\\n・クロージング動画：1名\\n\\n"
 "動画編集に挑戦してみたい人、フェスを一緒につくりたい人、大歓迎です！\\n"
 "興味のある方は、以下のフォームから応募してください🙌\\n\\n"
 "■応募期限\\n9/30（水）23:59\\n\\n"
 "■応募フォーム\\n%s\\n\\n"
 "気になることがあれば、コメントで気軽に聞いてください！" % F("movie-staff"))

B3 = ("10/24（土）のPOSSEフェスに向けて、オープニング動画・クロージング動画を制作しています！🎥\\n\\n"
 "POSSEフェスをみんなでつくるために、協力してほしいことが2つあります！🙌\\n\\n"
 "■① オープニング動画のアンケート\\n皆さんの声を動画に取り入れたいと思っています！\\n"
 "1〜2分ほどで回答できるので、全員ご協力をお願いします！\\n\\n"
 "回答期限：10/12（月）23:59\\n%s\\n\\n"
 "■② クロージング動画の素材提出\\n「あなたにとってPOSSEとは？」をテーマにした動画の提出をお願いします！\\n\\n"
 "あわせて、皆さんのPOSSEライフが伝わる「自由動画」も募集しています。\\n"
 "活動中の様子や仲間との思い出など、ぜひ送ってください✨\\n\\n"
 "・「あなたにとってPOSSEとは？」：皆さんに提出をお願いします\\n"
 "・自由動画：提出は任意です\\n\\n"
 "提出期限：どちらも10/15（木）23:59\\n%s\\n\\n"
 "撮影方法や提出方法は、フォーム内をご確認ください！\\n"
 "期生やPOSSEの垣根を超えて、みんなの想いが詰まった動画にしたいと思っています。\\n"
 "ご協力よろしくお願いします！🔥" % (F("opening-survey"), F("closing-movie")))

B4 = ("POSSEフェスのクロージング動画について、提出期限が近づいてきました！\\n\\n"
 "まだ提出していない方は、ご協力をお願いします！🙇‍♀️\\n\\n"
 "■提出してほしいもの\\n①「あなたにとってPOSSEとは？」の動画\\n② POSSEライフが伝わる自由動画（任意）\\n\\n"
 "■提出期限\\n10/15（木）23:59\\n\\n"
 "■提出フォーム\\n%s\\n\\n"
 "撮影方法などは、このグループの「POSSEフェス動画制作｜アンケート・動画提出のお願い」を確認してください！\\n\\n"
 "オープニング動画のアンケートに回答してくださった皆さん、ありがとうございました！✨\\n"
 "動画も、たくさんの方の想いを届けられたら嬉しいです！" % F("closing-movie"))

B5 = ("POSSEフェス当日の午前中に、社会人メンバーによるハッカソンの最終発表があります！💻\\n\\n"
 "社会人として働いている先輩たちが、忙しい合間を縫ってつくったアプリを見られる機会です✨\\n\\n"
 "■日時\\n10/24（土）10:00〜11:30\\n\\n"
 "■場所\\nビジョンセンター京橋 8階 803\\n\\n"
 "午後のPOSSEフェスと同じ会場の別室です。\\n"
 "フェスのメイン会場「809」とは部屋が異なるので、ご注意ください！\\n\\n"
 "■発表予定\\n・外食中、苦手な人と至近距離になるストレスをなくすアプリ\\n"
 "・ギターで絶対音感を身につける練習ができるアプリ\\nなど\\n\\n"
 "見に来てくれた方は、審査にも参加できます！🗳️\\n"
 "「使ってみたい！」「これ好き！」という目線で、ぜひ評価してください。\\n\\n"
 "見学は任意です。興味のある方は、当日この時間・場所へお越しください！🙌")

B6 = ("いよいよ10/24（土）はPOSSEフェスです！！🎉\\n"
 "当日の集合時間や会場をまとめたので、参加する皆さんは必ず確認してください！\\n\\n"
 "■日時\\n10/24（土）13:00開始／17:30終了予定\\n\\n"
 "■集合時間\\n\\n"
 "【12:00集合｜運営・準備メンバー】\\n・6期生マーケ局\\n・結束局\\n・4期生全員\\n・本部生\\n\\n"
 "【12:30集合｜上記以外のPOSSE生】\\n・その他の5〜7期生\\n\\n"
 "自分がどちらの集合時間に該当するか確認をお願いします！\\n\\n"
 "■集合場所\\nビジョンセンター京橋 8階 809\\n\\n"
 "東京都中央区京橋3-7-1 相互館110タワー 8階\\n\\n"
 "・東京メトロ銀座線「京橋駅」2番出口直結\\n"
 "・都営浅草線「宝町駅」A4出口から徒歩約2分\\n"
 "・JR「東京駅」八重洲南口から徒歩約5分\\n\\n"
 "会場に到着したら、そのまま809へお越しください！\\n\\n"
 "■当日のタイムテーブル\\n"
 "13:00〜13:10\u3000オープニング\\n"
 "13:10〜14:10\u3000熱中ターム企画\\n"
 "14:10〜14:30\u3000休憩・会場準備\\n"
 "14:30〜16:15\u3000卒業制作発表・コメント\\n"
 "16:15〜16:25\u3000休憩\\n"
 "16:25〜17:25\u3000卒業生送り出し・メッセージ\\n"
 "17:25〜17:30\u3000クロージング\\n\\n"
 "進行状況によって時間が前後する場合があります。\\n\\n"
 "■持ち物・服装\\n・持ち物：特に指定なし\\n・服装：自由\\n\\n"
 "熱中ターム企画中は机・椅子を設置しない予定です。\\n"
 "動きやすく、過ごしやすい服装がおすすめです！\\n\\n"
 "■当日のお願い\\n"
 "・14:10〜14:30の休憩時間に、机・椅子の配置変更へご協力ください\\n"
 "・原則、最後までの参加をお願いします\\n"
 "・やむを得ず途中退出する場合は、事前に運営へ連絡してください\\n"
 "・企画・発表中の出入りはできるだけ避け、休憩時間に移動してください\\n"
 "・ごみは会場内の指定場所へ捨ててください\\n\\n"
 "■遅刻・欠席\\n分かった時点で運営へ個別にご連絡ください。\\n\\n"
 "みんなで最高のPOSSEフェスをつくりましょう！！🔥")

# notice: (slot, title, body, 投稿日時)
PF_NOTICES = [
    ("n1", "POSSEフェス2026｜開催のお知らせ・出欠回答のお願い", B1, "2026-09-24 12:00:00+09"),
    ("n2", "POSSEフェス｜動画制作メンバー募集",                  B2, "2026-09-25 12:00:00+09"),
    ("n3", "POSSEフェス動画制作｜アンケート・動画提出のお願い",  B3, "2026-10-05 21:00:00+09"),
    ("n4", "POSSEフェス｜動画提出は10/15まで！",                 B4, "2026-10-13 12:00:00+09"),
    ("n5", "POSSE社会人ハッカソン｜最終発表を見に来ませんか？",  B5, "2026-10-19 19:30:00+09"),
    ("n6", "POSSEフェス2026｜当日の集合・タイムテーブル",        B6, "2026-10-19 21:00:00+09"),
]
notice_start = max([n[0] for n in mu.notices] + [r[0] for r in yk.yk_notice_rows]
                   + [r[0] for r in hb.hb_notice_rows]) + 1  # 29
pf_notice_rows = []  # (id,title,body,g,author,created)
pf_nid = {}
nid = notice_start
for slot, title, body, created in PF_NOTICES:
    pf_notice_rows.append((nid, title, body, G, AUTHOR, created))
    pf_nid[slot] = nid
    nid += 1

# tasks: (slot, title, body, due, formpath, required)
PF_TASK_DEFS = [
    ("n1", "POSSEフェスの出欠を回答する",
     "参加・不参加にかかわらず、出欠フォームから回答してください。予定未定の場合は「未定」で回答してください。",
     "2026-09-30 23:59:00+09", "attendance", True),
    ("n2", "POSSEフェスの動画制作メンバーに応募する",
     "オープニング／クロージング動画の制作メンバーに応募します。6期生・7期生のうち、応募を希望する人が対象です。",
     "2026-09-30 23:59:00+09", "movie-staff", False),
    ("n3", "オープニング動画のアンケートに回答する",
     "オープニング動画のアンケートに回答してください。1〜2分で回答できます。全員が対象です。",
     "2026-10-12 23:59:00+09", "opening-survey", True),
    ("n3", "「あなたにとってPOSSEとは？」の動画を提出する",
     "クロージング動画用に「あなたにとってPOSSEとは？」のテーマ動画を、フォームの該当提出欄から提出してください。全員が対象です。",
     "2026-10-15 23:59:00+09", "closing-movie", True),
    ("n3", "POSSEライフが伝わる自由動画を提出する",
     "クロージング動画用の自由動画を、フォームの自由動画提出欄から提出してください。提出は任意です。",
     "2026-10-15 23:59:00+09", "closing-movie", False),
]
pf_task_rows = []  # (id, notice_id, title, body, due, form_url, required)
pf_tid = {}        # label -> task_id ; labels: t_shukketsu, t_movie_staff, t_survey, t_theme, t_free
labels = ["t_shukketsu", "t_movie_staff", "t_survey", "t_theme", "t_free"]
task_start = max([t[0] for t in mu.tasks] + [r[0] for r in yk.yk_task_rows]) + 1  # 17
tid = task_start
for (slot, title, body, due, formpath, required), lab in zip(PF_TASK_DEFS, labels):
    pf_task_rows.append((tid, pf_nid[slot], title, body, due, F(formpath), required))
    pf_tid[lab] = tid
    tid += 1

# ---- コメント（8〜12件） ----
def ck(u): assert u in MEMBERS or u in HONBU, "author %d 閲覧不可" % u
pf_comments = []
def addc(slot, author, body, created):
    ck(author)
    pf_comments.append((pf_nid[slot], author, body, created))

# n1 出欠回答(09-24投稿): 未定確認 → 本部回答
addc("n1", 4,  "予定がまだ確定していない場合は、未定で回答して大丈夫ですか？", "2026-09-24 14:00:00+09")
addc("n1", 1,  "大丈夫です！今の時点で回答して、予定が決まったら更新をお願いします！", "2026-09-24 15:30:00+09")  # 本部
# n2 動画募集(09-25投稿): 6.0〜7.0期生の質問 → 本部回答 （応募希望者 user12 を質問者に）
addc("n2", 12, "動画編集の経験が少ないのですが、応募しても大丈夫ですか？", "2026-09-26 10:00:00+09")
addc("n2", 1,  "もちろんです！挑戦してみたい気持ちがあれば、ぜひ応募してください🙌", "2026-09-26 12:00:00+09")  # 本部
# n3 動画協力(10-05投稿): 提出方法の質問 → 本部回答
addc("n3", 5,  "テーマ動画と自由動画は、同じフォームから提出する形ですか？", "2026-10-06 09:00:00+09")
addc("n3", 1,  "はい！それぞれの提出欄を確認して送ってください。自由動画は任意です！", "2026-10-06 12:00:00+09")  # 本部
# n4 リマインド(10-13投稿): 提出報告（提出状況と一致させる: user6 はテーマ動画提出済に）
addc("n4", 6,  "テーマ動画を提出しました！自由動画も探してみます！", "2026-10-14 20:00:00+09")
# n5 ハッカソン(10-19 19:30投稿): 見学の意向
addc("n5", 7,  "午前の発表を見てから、午後のフェスに参加したいです！", "2026-10-19 20:00:00+09")
# n6 当日案内(10-19 21:00投稿): 確認コメント（21:00以降）
addc("n6", 8,  "メイン会場は809ですね。集合時間も確認しました！", "2026-10-19 21:30:00+09")

# ---- 既読・提出（代表ユーザーで8状態）----
pf_reads = []  # (notice_id, u, at)
pf_subs = []   # (task_id, u, at)
def addr(slot, u, at):
    ck(u)
    pf_reads.append((pf_nid[slot], u, at))
def adds(lab, u, at):
    ck(u)
    pf_subs.append((pf_tid[lab], u, at))

# 代表8状態:
# user09: 最新の当日案内(n6)が未読 -> n6既読なし（ただし他notice既読はあり得る。ここでは最小限）
addr("n1", 9, "2026-09-25 09:00:00+09")  # n1は既読(出欠は後述で未提出=状態の衝突回避のためuser9は出欠提出なし)
# user10: 当日案内(n6)を既読 -> n6既読
addr("n6", 10, "2026-10-19 21:40:00+09")
# user11: 出欠回答済み -> n1既読 + t_shukketsu提出(期限内)
addr("n1", 11, "2026-09-24 13:00:00+09"); adds("t_shukketsu", 11, "2026-09-28 20:00:00+09")
# user13: 出欠が期限超過かつ未提出 -> n1既読 / t_shukketsu提出なし(due09-30<基準日)
addr("n1", 13, "2026-09-25 10:00:00+09")
# user14: 必須アンケート(t_survey)提出済み -> n3既読 + t_survey提出(期限10-12内)
addr("n3", 14, "2026-10-05 22:00:00+09"); adds("t_survey", 14, "2026-10-10 19:00:00+09")
# user15: 必須動画(t_theme)が期限超過かつ未提出 -> n3既読 / t_theme提出なし(due10-15<基準日)
addr("n3", 15, "2026-10-05 22:30:00+09")
# user16: 任意の自由動画(t_free)未提出 -> n3既読 / t_free提出なし(任意)
addr("n3", 16, "2026-10-06 08:00:00+09")
# user12: 任意の制作応募(t_movie_staff)は応募希望者のみ提出済み -> n2既読 + t_movie_staff提出(6-7期生)
addr("n2", 12, "2026-09-25 13:00:00+09"); adds("t_movie_staff", 12, "2026-09-29 21:00:00+09")

# 提出済みコメントをした人の提出状況を一致させる:
# n4で user6 が「テーマ動画を提出しました」→ t_theme提出 + n3/n4既読
addr("n3", 6, "2026-10-06 10:00:00+09"); addr("n4", 6, "2026-10-13 13:00:00+09")
adds("t_theme", 6, "2026-10-14 19:30:00+09")

# コメント者はその時点で元のお知らせを既読（コメントより前）。重複は避ける。
read_keys = set((n, u) for (n, u, _a) in pf_reads)
def ensure_read(slot, u, at):
    key = (pf_nid[slot], u)
    if key in read_keys or u in HONBU:  # 本部はロールで閲覧(既読行不要)
        return
    read_keys.add(key)
    pf_reads.append((pf_nid[slot], u, at))
COMMENT_READS = {
    ("n1", 4): "2026-09-24 13:50:00+09",
    ("n2", 12): None,  # 既にn2既読登録済
    ("n3", 5): "2026-10-06 08:50:00+09",
    ("n4", 6): None,   # 既にn4既読登録済
    ("n5", 7): "2026-10-19 19:50:00+09",
    ("n6", 8): "2026-10-19 21:20:00+09",
}
for (slot, u), at in COMMENT_READS.items():
    if at is not None:
        ensure_read(slot, u, at)

# =====================================================================
# 結合して書き出し（MU + 横もく + HarborS + POSSEフェス）
# =====================================================================
def allrows_notices():
    rows = []
    for n_id, title, body, g, author, created, slot, p in mu.notices:
        rows.append((n_id, title, body, g, author, created))
    rows += list(yk.yk_notice_rows)
    rows += list(hb.hb_notice_rows)
    rows += list(pf_notice_rows)
    return rows

def write_notices():
    lines = ["--",
             "-- お知らせ（熱中MU=1-18 / 横もく=19-24 / HarborS=25-28 / POSSEフェス=29-34）。",
             "-- 生成: gen_notices_posse_fes_2026.py（MU・横もく・HarborSも再生成。idempotent）。",
             "-- POSSEフェス(group22): author=本部(user1,role2), show_in_group=true。",
             "--",
             "insert into public.notices (id, title, body, show_in_group, group_id, author_id, role_id, created_at, updated_at) values"]
    rows = []
    for n_id, title, body, g, author, created in allrows_notices():
        rows.append("    (%d, '%s', E'%s', true, %d, %s, 2, '%s', '%s')"
                    % (n_id, esc(title), body, g, uid(author), created, created))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
    (SEEDS / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_tasks():
    lines = ["--",
             "-- タスク（熱中MU=1-12 / 横もく=13-16 / POSSEフェス=17-21）。HarborSはタスクなし。",
             "-- due_at はお知らせ本文の期限と一致。POSSEフェスの5タスクは基準日2026-10-19時点で全て期限終了済み。",
             "--",
             "insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values"]
    rows = []
    for t_id, n_id, title, body, due, form_url, required, key in mu.tasks:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in yk.yk_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    for t_id, n_id, title, body, due, form_url, required in pf_task_rows:
        rows.append("    (%d, %d, '%s', '%s', '%s', '%s', %s)"
                    % (t_id, n_id, esc(title), esc(body), due, form_url, str(required).lower()))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
    (SEEDS / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_comments():
    lines = ["--",
             "-- コメント（熱中MU + 横もく + HarborS + POSSEフェス）。author は対象グループのメンバーまたは本部。",
             "-- 本部(user1)の回答は質問より後。POSSEフェス⑥へのコメントは10-19 21:00以降、全て基準日10-19以内。",
             "--",
             "insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values"]
    rows = []
    src = list(mu.comments) + list(yk.yk_comments) + list(hb.hb_comments) + list(pf_comments)
    for n_id, author, body, created in src:
        rows.append("    (%d, %s, E'%s', '%s', '%s')" % (n_id, uid(author), esc(body), created, created))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_reads():
    lines = ["--",
             "-- 既読（熱中MU + 横もく + HarborS + POSSEフェス）。user は対象グループのメンバー。投稿後〜基準日2026-10-19以内。",
             "-- POSSEフェス代表(group22): user09=n6(当日案内)未読 / user10=n6既読 / user11=出欠提出済 /",
             "--   user13=出欠期限超過未提出 / user14=必須アンケート提出済 / user15=必須動画期限超過未提出 /",
             "--   user16=任意自由動画未提出 / user12=制作応募(応募希望者)提出済",
             "--",
             "insert into public.notice_reads (notice_id, user_id, read_at) values"]
    rows = []
    src = list(mu.reads) + list(yk.yk_reads) + list(hb.hb_reads) + list(pf_reads)
    for n_id, u, at in src:
        rows.append("    (%d, %s, '%s')" % (n_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_subs():
    lines = ["--",
             "-- 提出（熱中MU + 横もく + POSSEフェス）。HarborSはタスクなし。投稿後〜基準日2026-10-19以内。",
             "-- POSSEフェス: 出欠/アンケート/テーマ動画/自由動画/制作応募。応募は6-7期生(1-60)の希望者のみ。",
             "--",
             "insert into public.task_submissions (task_id, user_id, submitted_at) values"]
    rows = []
    src = list(mu.subs) + list(yk.yk_subs) + list(pf_subs)
    for t_id, u, at in src:
        rows.append("    (%d, %s, '%s')" % (t_id, uid(u), at))
    lines.append(",\n".join(rows) + ";")
    (SEEDS / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

write_notices(); write_tasks(); write_comments(); write_reads(); write_subs()

print("MU n=%d t=%d / YK n=%d t=%d / HB n=%d t=0 / PF n=%d t=%d c=%d r=%d s=%d"
      % (len(mu.notices), len(mu.tasks), len(yk.yk_notice_rows), len(yk.yk_task_rows),
         len(hb.hb_notice_rows), len(pf_notice_rows), len(pf_task_rows),
         len(pf_comments), len(pf_reads), len(pf_subs)))
print("PF notice ids:", [r[0] for r in pf_notice_rows], " task ids:", [r[0] for r in pf_task_rows])
