#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
4人構成（user01=POSSE①, 02=②, 03=③, admin01=90 本部）向けに、
以前作成したお知らせ群（POSSE全体/横もく/HarborS/POSSEフェス/熱中MU/課題サポート）を
新グループID(08_groups.sql: 1-20)へ載せ替えて復活させる。

投稿者は全て本部 admin01(90), role_id=2（現状サバリは90のみのため本部投稿に統一）。
閲覧者＝対象グループのメンバー（09_user_groups）または本部。基準日 2026-10-19。

出力: 10_notices.sql / 12_notice_comments.sql / 13_notice_reads.sql / 14_tasks.sql / 15_task_submissions.sql
（11_attachments / 16_mu / 17_dm は空のまま）
"""
from pathlib import Path
S = Path("supabase/seeds")
A = 90  # 本部 admin01
def uid(n): return "'00000000-0000-0000-0000-0000000000%02d'" % n
def esc(s): return s.replace("'", "''")

# グループID（08_groups.sql と一致）
G = dict(posse1=1, posse2=2, posse3=3, zentai=4, yoko_zen=5, yoko_kou=6, harbors=7, fes=8,
         mu1_zen=9, mu1_kou=10, mu2_zen=11, mu2_kou=12, mu3_zen=13, mu3_kou=14,
         kadai70_1=15, kadai75_1=16, kadai70_2=17, kadai75_2=18, kadai70_3=19, kadai75_3=20,
         dx1=21, dx2=22, dx3=23)
# 各POSSEの学生(閲覧者)
STU = {1: 1, 2: 2, 3: 3}

notices = []  # (id, title, body, group, created)  author=90 role=2 固定
comments = []  # (notice_id, author, body, created)
reads = []     # (notice_id, user, at)
tasks = []     # (task_id, notice_id, title, body, due, form, required)
subs = []      # (task_id, user, at)
_nid = [0]; _tid = [0]
def N(title, body, g, created):
    _nid[0] += 1
    notices.append((_nid[0], title, body, g, created))
    return _nid[0]
def T(nid, title, body, due, form, required):
    _tid[0] += 1
    tasks.append((_tid[0], nid, title, body, due, form, required))
    return _tid[0]

def form(p): return "https://example.com/%s" % p

# ============ POSSE全体(4) ============
n = N("POSSEへようこそ！",
      "今年度のPOSSEが始まりました🎉\\nこのグループでは全体向けの連絡を共有します。\\n困ったことがあればいつでも相談してください！",
      G["zentai"], "2026-05-03 10:00:00+09")
reads += [(n, 1, "2026-05-03 10:30:00+09"), (n, 2, "2026-05-03 12:00:00+09")]
comments += [(n, 1, "よろしくお願いします！今年度も頑張ります🔥", "2026-05-03 11:00:00+09")]

# ============ 横もく 前期(5) / 後期(6) ============
def yokomoku(g, created_base, kou=False):
    label = "後期" if kou else "前期"
    n1 = N("今週の横もく｜予定入力のお願い",
           "こんにちは！今週の横もくを調整したいので、参加できる日時の入力をお願いします🙌\\n\\n■お願い\\n・参加可能な日時を入力（参加不可でも回答）\\n・途中参加/退出の希望も入力可\\n\\n■回答期限\\n%s\\n\\n■予定入力フォーム\\n%s" % (created_base, form("yokomoku/yotei")),
           g, created_base + " 12:00:00+09" if False else "2026-09-07 12:00:00+09" if not kou else "2026-10-06 12:00:00+09")
    n2 = N("今週の横もく｜開催日時と内容のお知らせ",
           "予定入力ありがとうございました！開催が決まりました🎉\\n\\n■開催日時\\n%s 20:00〜22:00\\n\\n■参加先\\n%s\\n\\n■内容\\n進捗共有・もくもく作業・疑問点の相談\\n\\n■連絡\\n遅刻・欠席はコメント欄へ。" % ("2026-09-10(木)" if not kou else "2026-10-13(火)", form("yokomoku/room")),
           g, "2026-09-09 12:00:00+09" if not kou else "2026-10-09 12:00:00+09")
    n3 = N("横もくの振り返りをお願いします！",
           "今日の横もく参加ありがとうございました🙌\\n取り組んだこと・分かったこと・次に進めたいことを振り返りフォームから回答してください。\\n\\n■回答期限\\n%s\\n■フォーム\\n%s" % ("2026-09-12(土) 23:59" if not kou else "2026-10-21(水) 23:59", form("yokomoku/furikaeri")),
           g, "2026-09-10 22:15:00+09" if not kou else "2026-10-13 22:15:00+09")
    # タスク（予定入力=必須, 振り返り=任意）
    tt = T(n1, "今週の横もくの参加可能日時を入力する", "予定入力フォームから参加可能な日時を入力してください。", "2026-09-08 23:59:00+09" if not kou else "2026-10-08 23:59:00+09", form("yokomoku/yotei"), True)
    T(n3, "横もくの振り返りを回答する", "振り返りフォームから回答してください（参加者対象・欠席者は不要）。", "2026-09-12 23:59:00+09" if not kou else "2026-10-21 23:59:00+09", form("yokomoku/furikaeri"), False)
    # 既読・コメント・提出（全員向けグループ: 01/02/03）
    reads.append((n1, 1, ("2026-09-07 13:00:00+09" if not kou else "2026-10-06 13:00:00+09")))
    reads.append((n2, 2, ("2026-09-09 13:00:00+09" if not kou else "2026-10-09 13:30:00+09")))
    comments.append((n1, 1, "授業があるので20時30分ごろから参加します！", ("2026-09-07 15:00:00+09" if not kou else "2026-10-06 15:00:00+09")))
    comments.append((n1, A, "了解です！着いたらそのまま合流してください🙌", ("2026-09-07 16:00:00+09" if not kou else "2026-10-06 16:00:00+09")))
    # 予定入力タスク提出（期限内, user01）
    subs.append((tt, 1, ("2026-09-08 10:00:00+09" if not kou else "2026-10-08 10:00:00+09")))
yokomoku(G["yoko_zen"], "2026-09-08(火) 23:59", kou=False)
yokomoku(G["yoko_kou"], "2026-10-08(木) 23:59", kou=True)

# ============ HarborS(7) ============
hb1 = N("HarborSを利用する前・帰る前に確認してください",
        "HarborSを気持ちよく使うために、利用前と帰る前のチェックをお願いします🙏\\n\\n■利用前\\n・最新の利用案内/制限を確認\\n・大人数利用や不明点は事前に本部へ相談\\n\\n■帰る前（原状復帰）\\n・机椅子備品を元に戻す\\n・私物の置き忘れ確認\\n・ごみは持ち帰る\\n\\n■みんなで使う場所です。配慮をお願いします😊",
        G["harbors"], "2026-09-01 12:00:00+09")
hb2 = N("HarborSに置いている荷物を確認してください",
        "共有スペースに荷物やごみが残っています。心当たりのある方は確認をお願いします🙌\\n・自分の荷物は持ち帰る\\n・不要物は所定の方法で片付け\\n・判断に迷うものは本部へ相談（自己判断で捨てない）",
        G["harbors"], "2026-09-07 12:00:00+09")
hb3 = N("10/5〜10/7｜オフィス利用制限のお知らせ",
        "ISMS審査のため、2026/10/5(月)〜10/7(水)は社員以外の入室ができません（終日不可）。\\n前日10/4(日)利用者は帰宅時に原状復帰をお願いします。\\n代替作業場所は確定しだい案内します📌",
        G["harbors"], "2026-09-18 16:30:00+09")
reads += [(hb1, 1, "2026-09-01 13:00:00+09"), (hb3, 2, "2026-09-18 18:00:00+09"), (hb2, 3, "2026-09-07 18:45:00+09")]
comments += [
    (hb1, 1, "MUに10人ほどで対面参加したいのですが、事前に確認した方がいいですか？", "2026-09-02 10:00:00+09"),
    (hb1, A, "はい！利用日・時間・人数を担当本部へ事前に連絡してください🙌", "2026-09-02 12:30:00+09"),
    (hb2, 3, "置いていた荷物は自分のものでした。今日持ち帰ります。失礼しました！", "2026-09-07 19:00:00+09"),
    (hb3, 2, "10/6の夕方も利用できない、という理解で合っていますか？", "2026-09-19 11:00:00+09"),
    (hb3, A, "はい、10/5〜10/7は終日入室できません。代替場所の案内を確認してください！", "2026-10-02 13:00:00+09"),
]

# ============ POSSEフェス(8) ============
f1 = N("POSSEフェス2026｜開催のお知らせ・出欠回答のお願い",
       "10/24(土)にPOSSEフェスを開催します！🎉\\nコンセプトは「POSSEが一つになる文化祭」。\\n参加・不参加にかかわらず全員フォームへ回答をお願いします（未定も可）。\\n\\n■回答期限\\n9/30(水)23:59\\n■出欠フォーム\\n%s" % form("posse-fes/attendance"),
       G["fes"], "2026-09-24 12:00:00+09")
f2 = N("POSSEフェス｜動画制作メンバー募集",
       "オープニング/クロージング動画を一緒につくる人を募集します🎬\\n■対象\\n6期生・7期生\\n■応募期限\\n9/30(水)23:59\\n■フォーム\\n%s" % form("posse-fes/movie-staff"),
       G["fes"], "2026-09-25 12:00:00+09")
f3 = N("POSSEフェス動画制作｜アンケート・動画提出のお願い",
       "オープニング動画のアンケート(〜10/12)と、クロージング動画の素材提出にご協力ください🎥\\n■アンケート\\n%s\\n■動画提出（テーマ動画＝必須/自由動画＝任意）\\nテーマ動画・自由動画ともに：10/24(土)23:59まで\\n%s" % (form("posse-fes/opening-survey"), form("posse-fes/closing-movie")),
       G["fes"], "2026-10-05 21:00:00+09")
f4 = N("POSSEフェス｜動　画画提出は10/15まで！",
       "クロージング動画の提出期限が近づいています🙇\\n①テーマ動画（必須） ②自由動画（任意）\\n■期限\\nどちらも10/24(土)23:59まで\\n■フォーム\\n%s" % form("posse-fes/closing-movie"),
       G["fes"], "2026-10-13 12:00:00+09")
f6 = N("POSSEフェス2026｜当日の集合・タイムテーブル",
       "いよいよ10/24(土)はPOSSEフェスです！🎉\\n■日時\\n13:00開始/17:30終了予定\\n■集合\\n運営・準備メンバーは12:00、その他は12:30\\n■場所\\nビジョンセンター京橋 8階 809\\n■タイムテーブル\\n13:00 オープニング / 13:10 熱中企画 / 14:30 卒制発表 / 16:25 卒業生送り出し / 17:25 クロージング",
       G["fes"], "2026-10-19 21:00:00+09")
# フェスのタスク（出欠=必須, 動画応募=任意, アンケート=必須, テーマ動画=必須, 自由動画=任意）
t_shu = T(f1, "POSSEフェスの出欠を回答する", "出欠フォームから回答してください（未定も可）。", "2026-09-30 23:59:00+09", form("posse-fes/attendance"), True)
t_app = T(f2, "POSSEフェスの動画制作メンバーに応募する", "6期生・7期生で希望する人が対象。", "2026-09-30 23:59:00+09", form("posse-fes/movie-staff"), False)
t_sur = T(f3, "オープニング動画のアンケートに回答する", "アンケートに回答してください。", "2026-10-12 23:59:00+09", form("posse-fes/opening-survey"), True)
t_the = T(f3, "「あなたにとってPOSSEとは？」の動画を提出する", "テーマ動画をフォームの該当欄から提出してください。", "2026-10-24 23:59:00+09", form("posse-fes/closing-movie"), True)
t_fre = T(f3, "POSSEライフが伝わる自由動画を提出する", "自由動画をフォームの自由欄から提出してください（任意）。", "2026-10-24 23:59:00+09", form("posse-fes/closing-movie"), False)
# フェス 既読/コメント/提出（全員向け: 01/02/03, 本部90）
reads += [(f1, 1, "2026-09-24 13:00:00+09"), (f6, 2, "2026-10-19 21:40:00+09"), (f1, 2, "2026-09-25 09:00:00+09"), (f3, 3, "2026-10-05 22:00:00+09")]
comments += [
    (f1, 1, "予定がまだ確定していない場合は、未定で回答して大丈夫ですか？", "2026-09-24 14:00:00+09"),
    (f1, A, "大丈夫です！今の時点で回答して、決まったら更新をお願いします！", "2026-09-24 15:30:00+09"),
    (f3, 3, "テーマ動画と自由動画は同じフォームから提出する形ですか？", "2026-10-06 09:00:00+09"),
    (f3, A, "はい！それぞれの提出欄を確認して送ってください。自由動画は任意です！", "2026-10-06 12:00:00+09"),
    (f6, 2, "メイン会場は809ですね。集合時間も確認しました！", "2026-10-19 21:30:00+09"),
]
subs += [(t_shu, 1, "2026-09-28 20:00:00+09"), (t_sur, 3, "2026-10-10 19:00:00+09"), (t_app, 1, "2026-09-29 21:00:00+09")]

# ============ 熱中MU 前期/後期（①②③）============
def mu(gz, gk, p, posse_label):
    global reads, comments, subs
    stu = STU[p]
    z = form("posse/zoom/%d" % p)
    # 前期3件
    z1 = N("先輩LT・交流会のお知らせ",
            "今日は先輩LT・交流会です🔥\\n■開催\\n2026/9/7(月)19:30〜22:30\\n■集合\\n最初は全体Zoom、途中からPOSSE%d Zoom(%s)\\n■内容\\n先輩LT＆交流会\\n■連絡\\n遅刻欠席はコメント欄へ" % (p, z),
            gz, "2026-09-07 13:00:00+09")
    z2 = N("フェーズ末テストのお知らせ",
            "今日はフェーズ末テストです📝\\n■開催\\n2026/9/14(月)19:30〜22:30\\n■集合\\n自POSSE%d Zoom(%s)\\n■内容\\nこれまでの理解度確認" % (p, z),
            gz, "2026-09-14 13:00:00+09")
    z3 = N("ワークシフトのワークショップ",
            "今日は「ワークシフト」のワークショップです👀\\n■開催\\n2026/9/28(月)19:30〜22:30\\n■集合\\n自POSSE%d Zoom(%s)\\n■振り返り\\n終了後にフォーム提出(必須)：%s" % (p, z, form("mu/%d/furikaeri" % p)),
            gz, "2026-09-28 13:00:00+09")
    # 後期3件
    k1 = N("初回MU・熱中タームキックオフ",
            "熱中ターム後期スタートです🎉\\n■開催\\n2026/10/5(月)19:30〜22:30\\n■集合\\n自POSSE%d Zoom(%s)\\n■参加ルール\\nカメラオン/表示名「氏名（POSSE%d）」" % (p, z, p),
            gk, "2026-10-05 13:00:00+09")
    k2 = N("初回MUのスライド共有・フォーム回答のお願い",
            "初回MU参加ありがとうございました🙌\\nスライド：%s\\n確認フォーム(必須,〜10/11)：%s" % (form("slides/mu/%d/kickoff" % p), form("mu/%d/kakunin" % p)),
            gk, "2026-10-06 18:00:00+09")
    k3 = N("今週のMU・カリキュラムの進め方",
            "今日はカリキュラムの進め方を扱います📚\\n■開催\\n2026/10/19(月)19:30〜22:30\\n■集合\\n自POSSE%d Zoom(%s)\\n■振り返り\\nMU終了後、横もくで取り組んだことと次の目標を共有しましょう。" % (p, z),
            gk, "2026-10-19 13:00:00+09")
    # タスク: 前期③(振り返り,必須), 後期②(確認,必須), 前期①(感想,任意)。後期③(今週のMU振り返り)はタスクなし。
    tz1 = T(z1, "先輩LT・交流会の感想を回答する", "感想フォームから回答（任意）。", "2026-09-08 23:59:00+09", form("mu/%d/kansou" % p), False)
    tz3 = T(z3, "ワークショップの振り返りを提出する", "振り返りフォームから提出（必須）。", "2026-09-29 23:59:00+09", form("mu/%d/furikaeri" % p), True)
    tk2 = T(k2, "初回MUの確認フォームに回答する", "スライド確認後、確認フォームに回答（必須）。", "2026-10-11 23:59:00+09", form("mu/%d/kakunin" % p), True)
    # 既読/コメント/提出（該当POSSE生のみ）。最新MU(k3)は未読のまま残す（既読を付けない）。
    reads += [(z1, stu, "2026-09-07 19:40:00+09"), (z3, stu, "2026-09-28 19:05:00+09"),
              (k2, stu, "2026-10-06 21:00:00+09")]
    comments += [(z1, stu, "授業が長引くため20時ごろから参加します！", "2026-09-07 18:40:00+09"),
                 (z1, A, "了解です！入室したら合流してください🙌", "2026-09-07 19:05:00+09"),
                 (k2, stu, "初回を欠席した場合もフォームは回答した方がいいですか？", "2026-10-06 19:30:00+09"),
                 (k2, A, "はい！スライドを確認してから回答をお願いします！", "2026-10-06 20:10:00+09")]
    subs += [(tz3, stu, "2026-09-29 21:30:00+09")]  # 前期③ワークショップ振り返り（提出済み）。k3は未読のため提出なし。
mu(G["mu1_zen"], G["mu1_kou"], 1, "①")
mu(G["mu2_zen"], G["mu2_kou"], 2, "②")
mu(G["mu3_zen"], G["mu3_kou"], 3, "③")

# ============ 課題サポート 7.0(4件)/7.5(3件) ①②③ ============
def kadai(g70, g75, p):
    global reads, comments, subs
    stu = STU[p]
    v = {1: "渋谷オフィス 3F", 2: "渋谷オフィス 4F", 3: "渋谷オフィス 5F"}[p]
    def blk():
        return "■会場\\n%s（シード用の仮会場）\\nアクセス：%s\\n■講義/出欠担当\\n本部(admin01)\\n■連絡\\n遅刻欠席はコメント欄へ" % (v, form("kadai/venue"))
    h1 = N("かだサポ｜Webサイトの仕組み・HTML基礎", "初回はWebの仕組みとHTML基礎です🙌\\n■開催\\n2026/5/12(火)17:00〜19:00\\n■準備\\nPC・取り組んでいるカリキュラム\\n%s" % blk(), g70, "2026-05-11 18:00:00+09")
    h2 = N("かだサポ｜CSSの基礎とレイアウトを学ぼう", "CSS基礎とflex/中央寄せを扱います🎨\\n■開催\\n2026/5/14(木)17:00〜19:00\\n%s" % blk(), g70, "2026-05-13 18:00:00+09")
    h3 = N("かだサポ｜チーム開発に向けたGitHub基礎", "GitHubの基本操作を学びます🐙\\n■開催\\n2026/5/16(土)17:00〜19:00\\n※認証情報はコメントに書かないでください\\n%s" % blk(), g70, "2026-05-15 18:00:00+09")
    h4 = N("かだサポ｜issueを使った開発の進め方", "issueでタスク整理する流れを学びます📝\\n■開催\\n2026/5/30(土)17:00〜19:00\\n%s" % blk(), g70, "2026-05-29 18:00:00+09")
    k1 = N("後期のかだサポが始まります！", "後期の課題サポート開始です🎉\\n最初はHTML/CSSの基本を確認します。\\n■開催\\n2026/10/8(木)17:00〜19:00\\n%s" % blk(), g75, "2026-10-06 18:00:00+09")
    k2 = N("かだサポ｜GitHubの操作を一緒に確認しよう", "GitHubの基本操作を確認します🐙\\n■開催\\n2026/10/15(木)17:00〜19:00\\n※認証情報は公開コメントに書かない\\n%s" % blk(), g75, "2026-10-14 18:00:00+09")
    k3 = N("かだサポ｜バックエンドの仕組みを学ぼう", "バックエンドの概念を扱います💻\\n■開催\\n2026/10/19(月)17:30〜19:00\\n（ph2の内容が目安。参加条件ではありません）\\n%s" % blk(), g75, "2026-10-19 09:00:00+09")
    reads += [(h1, stu, "2026-05-11 19:00:00+09"), (k1, stu, "2026-10-06 19:30:00+09"), (k3, stu, "2026-10-19 10:00:00+09")]
    comments += [(h1, stu, "授業があるので17時30分ごろから参加します！", "2026-05-12 15:00:00+09"),
                 (h1, A, "了解です！着いたら合流してください🙌", "2026-05-12 16:00:00+09"),
                 (k2, stu, "次回、ブランチを分けて作業する流れも確認できると嬉しいです！", "2026-10-15 19:30:00+09")]
kadai(G["kadai70_1"], G["kadai75_1"], 1)
kadai(G["kadai70_2"], G["kadai75_2"], 2)
kadai(G["kadai70_3"], G["kadai75_3"], 3)

# ============ 冬のDX ①②③（参加可否フォーム, 締切11/15, 全員未着手）============
def winter_dx(g, p):
    stu = STU[p]
    n = N("冬のDX%s｜参加可否の回答をお願いします" % {1: "①", 2: "②", 3: "③"}[p],
          "冬のDXを開催します！❄️\\n参加・不参加にかかわらず、下記フォームから回答をお願いします。\\n\\n■回答期限\\n2026/11/15(土) 23:59\\n\\n■参加可否フォーム\\n%s\\n\\n不明点があればコメントでどうぞ💬" % form("winter-dx/%d/attendance" % p),
          g, "2026-10-15 12:00:00+09")
    T(n, "冬のDXの参加可否を回答する",
      "冬のDXの参加可否を、参加可否フォームから回答してください（参加・不参加どちらでも回答）。",
      "2026-11-15 23:59:00+09", form("winter-dx/%d/attendance" % p), True)
    # お知らせは該当POSSE生が既読（タスクは全員未着手＝提出なし）
    reads.append((n, stu, "2026-10-15 13:00:00+09"))
winter_dx(G["dx1"], 1)
winter_dx(G["dx2"], 2)
winter_dx(G["dx3"], 3)

# ===================== 書き出し =====================
def wn():
    # notice_recommend（おすすめ＝「今週のお知らせ」）として 10/24 時点で表示する3系統に
    # recommended_until を設定（それ以外は null）。
    REC_UNTIL = "2026-10-24 23:59:59+09"
    RECOMMENDED = {
        (8,  "POSSEフェス2026｜当日の集合・タイムテーブル"),  # フェス当日
        (16, "かだサポ｜バックエンドの仕組みを学ぼう"),        # かだサポ① 最新
        (18, "かだサポ｜バックエンドの仕組みを学ぼう"),        # かだサポ② 最新
        (20, "かだサポ｜バックエンドの仕組みを学ぼう"),        # かだサポ③ 最新
        (21, "冬のDX①｜参加可否の回答をお願いします"),         # 冬のDX①
        (22, "冬のDX②｜参加可否の回答をお願いします"),         # 冬のDX②
        (23, "冬のDX③｜参加可否の回答をお願いします"),         # 冬のDX③
    }
    lines = ["--", "-- お知らせ（4人構成）。全て本部 admin01(90) が投稿(role_id=2)。group_id は 08_groups.sql。",
             "-- recommended_until は「今週のお知らせ（おすすめ）」として 10/24 まで表示する3系統のみ設定。",
             "--",
             "insert into public.notices (id, title, body, group_id, author_id, role_id, recommended_until, created_at, updated_at) values"]
    rows = []
    for (nid, t, b, g, c) in notices:
        rec = ("'%s'" % REC_UNTIL) if (g, t) in RECOMMENDED else "null"
        rows.append("    (%d, '%s', E'%s', %d, %s, 2, %s, '%s', '%s')" % (nid, esc(t), b, g, uid(A), rec, c, c))
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notices', 'id'), (select max(id) from public.notices));")
    (S / "10_notices.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
def wt():
    lines = ["--", "-- タスク。notice_id は 10_notices.sql。due_at は本文の期限と一致。", "--",
             "insert into public.tasks (id, notice_id, title, body, due_at, form_url, is_required) values"]
    rows = ["    (%d, %d, '%s', '%s', '%s', '%s', %s)" % (tid, nid, esc(t), esc(b), due, f, str(r).lower()) for (tid, nid, t, b, due, f, r) in tasks]
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.tasks', 'id'), (select max(id) from public.tasks));")
    (S / "14_tasks.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
def wc():
    lines = ["--", "-- コメント。author は対象グループのメンバー(学生)または本部(90)。本部回答は質問より後。", "--",
             "insert into public.notice_comments (notice_id, author_id, body, created_at, updated_at) values"]
    rows = ["    (%d, %s, E'%s', '%s', '%s')" % (nid, uid(au), esc(b), c, c) for (nid, au, b, c) in comments]
    lines.append(",\n".join(rows) + ";")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.notice_comments', 'id'), (select max(id) from public.notice_comments));")
    (S / "12_notice_comments.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
def wr():
    lines = ["--", "-- 既読。user は対象グループのメンバー。read_at は投稿後〜基準日2026-10-19以内。", "--",
             "insert into public.notice_reads (notice_id, user_id, read_at) values"]
    rows = ["    (%d, %s, '%s')" % (nid, uid(u), at) for (nid, u, at) in reads]
    lines.append(",\n".join(rows) + ";")
    (S / "13_notice_reads.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
def ws():
    lines = ["--", "-- 提出。task_id は 14_tasks.sql。submitted_at は公開後〜基準日2026-10-19以内。", "--",
             "insert into public.task_submissions (task_id, user_id, submitted_at) values"]
    rows = ["    (%d, %s, '%s')" % (tid, uid(u), at) for (tid, u, at) in subs]
    lines.append(",\n".join(rows) + ";")
    (S / "15_task_submissions.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# ===== user01 の既読を補完（未読を数件だけ残す）=====
# user01 が閲覧できるグループ
U1_GROUPS = {1, 4, 5, 6, 7, 8, 9, 10, 15, 16, 21}
# 未読のまま残すお知らせ（group, title）: MUは最新1件のみ、他はデモ用
U1_KEEP_UNREAD = {
    (10, "今週のMU・カリキュラムの進め方"),            # 熱中①MU後期 の最新MU
    (8,  "POSSEフェス2026｜当日の集合・タイムテーブル"),  # フェス 当日案内
    (16, "かだサポ｜GitHubの操作を一緒に確認しよう"),     # 課題サポ7.5① GitHub
}
_existing_u1_reads = {nid for (nid, u, _at) in reads if u == 1}
for (nid, title, body, g, created) in notices:
    if g in U1_GROUPS and (g, title) not in U1_KEEP_UNREAD and nid not in _existing_u1_reads:
        # 既読日時は投稿日時の少し後（当日〜翌日）。基準日2026-10-19を超えないよう丸める。
        at = created  # 投稿直後に既読とみなす（投稿日時=既読日時で単純化）
        reads.append((nid, 1, at))
        _existing_u1_reads.add(nid)

# ===== user01 のタスク提出を補完（未着手=4件だけ残す）=====
# 未着手(未提出)のまま残すタスク（notice-group, task-title）:
#   アンケート(10/12,24日前) / テーマ動画(10/24,24日まで) / 自由動画(10/25,24日以降) / MU最新振り返り(10/21,24日前)
U1_KEEP_UNSUBMITTED = {
    (8, "オープニング動画のアンケートに回答する"),
    (8, "「あなたにとってPOSSEとは？」の動画を提出する"),
    (21, "冬のDXの参加可否を回答する"),
}
notice_group = {nid: g for (nid, title, body, g, created) in notices}
notice_created = {nid: created for (nid, title, body, g, created) in notices}
_existing_u1_subs = {tid for (tid, u, _at) in subs if u == 1}
for (tid, nid, title, body, due, f, req) in tasks:
    g = notice_group.get(nid)
    if g not in U1_GROUPS:
        continue
    if (g, title) in U1_KEEP_UNSUBMITTED:
        continue
    if tid in _existing_u1_subs:
        continue
    # 提出日時: 公開後・締切以前・基準日2026-10-19以前。安全に「公開日 or 10-15」の早い方の後、かつ締切前。
    created = notice_created[nid]
    at = "2026-10-15 12:00:00+09"
    if created > at:
        at = created  # 公開がそれより後ならその時刻
    if at > "2026-10-19":
        at = created  # 念のため基準日超なら公開時刻
    # 締切前チェック（due は 'YYYY-MM-DD ...'）。at>due なら due当日の少し前に。
    if at[:10] > due[:10]:
        at = due[:10] + " 09:00:00+09"
    subs.append((tid, 1, at))
    _existing_u1_subs.add(tid)

wn(); wt(); wc(); wr(); ws()
print("notices=%d tasks=%d comments=%d reads=%d subs=%d" % (len(notices), len(tasks), len(comments), len(reads), len(subs)))
