#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
2026年度 フォルダ/グループ/所属・投稿権限 seed 生成スクリプト（config 駆動）。

設計データ（YEAR / フォルダ階層 / グループ / 対象ユーザー集合 / チーム編成 /
アーカイブ / 代表・就活担当）をこのファイル上部で管理し、以下の seed を出力する:
  - supabase/seeds/07_folders.sql
  - supabase/seeds/08_groups.sql
  - supabase/seeds/09_user_groups.sql

実行:  python supabase/scripts/gen_seed_2026.py
出力は決定的（実行ごとに同一）。ユーザーは 04_profiles.sql の UUID 末尾番号で扱う。
"""

from pathlib import Path

YEAR = 2026
SUFFIX = f"_{YEAR}"

# ---- UUID ヘルパ（profiles の末尾番号 1..80 を UUID 文字列へ） ----
def uid(n: int) -> str:
    return f"00000000-0000-0000-0000-{n:012d}"

# =====================================================================
# 対象ユーザー集合（04_profiles.sql / 06_user_roles.sql から導出・明示設定）
# =====================================================================
# ロール: 1=サーバントリーダー(サバリ) / 2=本部 / 3=夏ハ運営
# 本部は user_groups に入れない（閲覧・投稿権限はロールで判定し、全グループが対象）。
# 本部の人でも、学生・サバリとして在籍するグループには通常どおり所属する。
HONBU = [1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75]  # role 2

# 熱中生（クラス別）: ①1-20 / ②21-40 / ③41-60
NECCHU_BY_CLASS = {
    1: list(range(1, 21)),
    2: list(range(21, 41)),
    3: list(range(41, 61)),
}
NECCHU_ALL = NECCHU_BY_CLASS[1] + NECCHU_BY_CLASS[2] + NECCHU_BY_CLASS[3]

# 熱中生 期別（7.0 / 7.5）。各クラス 6.0×7,6.5×3,7.0×7,7.5×3 の並び。
def class_block(base):  # base = クラス先頭番号(1,21,41)
    return {
        "6.0": list(range(base, base + 7)),      # 7人
        "6.5": list(range(base + 7, base + 10)),  # 3人
        "7.0": list(range(base + 10, base + 17)), # 7人
        "7.5": list(range(base + 17, base + 20)), # 3人
    }
NECCHU_PERIOD = {1: class_block(1), 2: class_block(21), 3: class_block(41)}

# 結束生: 4期=61-70 / 5期=71-80
KESSOKU_4 = list(range(61, 71))
KESSOKU_5 = list(range(71, 81))

# 結束サバリ（role1 ∩ 結束）= 61-65（全員 4期）
KESSOKU_SABARI = [61, 62, 63, 64, 65]
# 熱中サバリ（クラス別・担当クラスを明示管理）: 自クラスの role1 保持者
NECCHU_SABARI_BY_CLASS = {1: [1, 2, 3], 2: [21, 22, 23], 3: [41, 42, 43]}
NECCHU_SABARI_ALL = NECCHU_SABARI_BY_CLASS[1] + NECCHU_SABARI_BY_CLASS[2] + NECCHU_SABARI_BY_CLASS[3]

# ph担当サバリ（結束サバリの明示割当。本部兼任の61,62は本部ロールで権限を得るため担当からは外す）
PH56_SABARI = [63, 64]  # プロダクトビジネス / 選択カリキュラム
PH7_SABARI = [65]       # 卒業制作

# 熱中サバリ代表（各クラス、本部を持たないサバリから1人）: ①2 ②22 ③42
NECCHU_REP = {1: 2, 2: 22, 3: 42}

# =====================================================================
# チーム編成（安定順で均等割り。実行ごとに不変）
# =====================================================================
def split_abc(members):
    """members を安定順で A/B/C に均等割り（先頭から順に A,B,C,A,B,C...）。"""
    teams = {"A": [], "B": [], "C": []}
    order = ["A", "B", "C"]
    for i, m in enumerate(sorted(members)):
        teams[order[i % 3]].append(m)
    return teams

# 新ハ7.0 対象=各クラスの7.0期生 / 新ハ7.5 対象=各クラスの7.5期生
# 夏ハ・チー開 対象=各クラスの熱中生全体（参加者設定）
def teams_for(activity):
    result = {}
    for cls in (1, 2, 3):
        if activity == "新ハ7.0":
            members = NECCHU_PERIOD[cls]["7.0"]
        elif activity == "新ハ7.5":
            members = NECCHU_PERIOD[cls]["7.5"]
        elif activity == "夏ハ":
            members = NECCHU_BY_CLASS[cls]
        elif activity == "チー開":
            members = NECCHU_BY_CLASS[cls]
        else:
            members = []
        result[cls] = split_abc(members)
    return result

ACTIVITIES = ["新ハ7.0", "新ハ7.5", "夏ハ", "チー開"]
ACTIVITY_TEAMS = {a: teams_for(a) for a in ACTIVITIES}
# 全体グループ表示名
ACTIVITY_ALL_NAME = {
    "新ハ7.0": "新ハ7.0全体",
    "新ハ7.5": "新ハ7.5全体",
    "夏ハ": "夏ハ熱中全体",
    "チー開": "チー開全体",
}
CLASS_MARK = {1: "①", 2: "②", 3: "③"}

# created_by に使う運営ユーザー（本部の代表）
CREATED_BY = uid(1)

# =====================================================================
# フォルダ階層（key は一意。name は表示名。親は key 参照）
# class_room_id は 03_class_rooms（1=①,2=②,3=③）
# term は新規登録時の定例グループ自動参加の判定に使う。子フォルダは親の term を引き継ぐ扱いのため、ターム直下のフォルダにだけ設定する。
# =====================================================================
folders = []  # (key, name, parent_key, class_room_id, archived, term)
def F(key, name, parent, class_room_id=None, archived=False, term=None):
    folders.append((key, name, parent, class_room_id, archived, term))

F("root", "2026", None)
# POSSE全体
F("posse_zentai", "POSSE全体", "root")
F("gasshuku", "合宿", "posse_zentai")
F("intern", "インターン募集", "posse_zentai")
# 結束
F("kessoku", "結束", "root", term="kessoku")
F("kessoku_mu", "MU", "kessoku")
F("kessoku_event", "イベント", "kessoku")
F("kessoku_ph56", "ph5.6", "kessoku")
F("kessoku_ph7", "ph7", "kessoku")
F("kessoku_sabari", "結束サバリ", "kessoku")
# 熱中
F("necchu", "熱中", "root", term="necchu")
F("necchu_common", "POSSE共通", "necchu")
F("necchu_common_event", "イベント", "necchu_common")
F("necchu_hackathon", "ハッカソン", "necchu_common")
#   ハッカソン配下の活動フォルダ
F("act_niha70", "新ハ7.0", "necchu_hackathon", archived=True)   # §9: 新ハ7.0フォルダはアーカイブ
F("act_niha75", "新ハ7.5", "necchu_hackathon")
F("act_natsuha", "夏ハ", "necchu_hackathon")
F("act_chikai", "チー開", "necchu_hackathon")
#   各活動のクラスフォルダ（class_room_id を設定）
for act_key, archived_flag in (("act_niha70", True), ("act_niha75", False),
                               ("act_natsuha", False), ("act_chikai", False)):
    for cls in (1, 2, 3):
        F(f"{act_key}_c{cls}", f"{CLASS_MARK[cls]}", act_key, cls, archived_flag)
# 熱中 各クラス
for cls in (1, 2, 3):
    F(f"necchu_c{cls}", f"{CLASS_MARK[cls]}", "necchu", cls)
    F(f"necchu_c{cls}_event", "イベント", f"necchu_c{cls}", cls)
# 熱中サバリ
F("necchu_sabari", "熱中サバリ", "necchu")
# 就活
F("shukatsu", "就活", "root", term="kessoku")

# folder key -> id 採番
folder_id = {}
for i, (key, *_rest) in enumerate(folders, start=1):
    folder_id[key] = i

# =====================================================================
# グループ（key 一意, name 表示名, folder_key, archived, 閲覧集合, 投稿集合）
# 権限は「閲覧(view)」と「投稿(post)」を集合で与え、
#   投稿者は閲覧も持つ（view に自動合流）。重複は user_groups 生成時に排除。
# =====================================================================
groups = []  # dict
def G(key, name, folder_key, view, post, archived=False, hashtag=None):
    # hashtag 既定は name。届け分けの単位に合わせて簡略化したいものは hashtag= で明示。
    groups.append({
        "key": key, "name": name + SUFFIX, "hashtag": hashtag if hashtag is not None else name,
        "folder": folder_key,
        "archived": archived, "view": set(view), "post": set(post),
    })

# ---- POSSE全体配下: 閲覧=全体 / 投稿=本部のみ（ロールで判定するため所属なし） ----
POSSE_ALL_VIEW = NECCHU_ALL + KESSOKU_4 + KESSOKU_5
for key, name, fol in (
    ("posse_fes", "POSSEフェス", "posse_zentai"),
    ("posse_dojo", "POSSE道場", "posse_zentai"),
    ("harbors", "HarborS", "posse_zentai"),
    ("natsuha_zentai", "夏ハ全体", "gasshuku"),
    ("chikai_gasshuku", "チー開合宿", "gasshuku"),
    ("commune", "commune養成募集", "intern"),
    ("job_yousei", "Job養成募集", "intern"),
):
    G(key, name, fol, POSSE_ALL_VIEW, [])

# ---- 結束全体・結束MU・結束イベント: 閲覧=結束4,5+結束サバリ / 投稿=結束サバリ ----
KESSOKU_VIEW = KESSOKU_4 + KESSOKU_5 + KESSOKU_SABARI
KESSOKU_POST = KESSOKU_SABARI
G("kessoku_zentai", "結束全体", "kessoku", KESSOKU_VIEW, KESSOKU_POST)
G("kessoku_mu_zen", "結束MU前半", "kessoku_mu", KESSOKU_VIEW, KESSOKU_POST, hashtag="MU")
G("kessoku_mu_kou", "結束MU後半", "kessoku_mu", KESSOKU_VIEW, KESSOKU_POST, hashtag="MU")
for key, name in (
    ("kessoku_fuyu", "結束冬バケ"), ("kessoku_haru", "結束春バケ"),
    ("kessoku_welpa", "結束ウェルパ"), ("kessoku_natsu", "結束夏バケ"),
):
    arch = key in ("kessoku_haru", "kessoku_welpa")  # §9
    G(key, name, "kessoku_event", KESSOKU_VIEW, KESSOKU_POST, archived=arch)

# ---- ph5.6: 閲覧=結束5期+担当サバリ / 投稿=担当サバリ ----
PH56_VIEW = KESSOKU_5 + PH56_SABARI
PH56_POST = PH56_SABARI
G("product_biz", "プロダクトビジネス", "kessoku_ph56", PH56_VIEW, PH56_POST)
G("select_curri", "選択カリキュラム", "kessoku_ph56", PH56_VIEW, PH56_POST)

# ---- ph7: 閲覧=結束4期+担当サバリ / 投稿=担当サバリ ----
PH7_VIEW = KESSOKU_4 + PH7_SABARI
PH7_POST = PH7_SABARI
G("sotsusei", "卒業制作", "kessoku_ph7", PH7_VIEW, PH7_POST)

# ---- 結束サバリ&本部: 閲覧=結束サバリ / 投稿=本部のみ ----
G("kessoku_sabari_honbu", "結束サバリ&本部", "kessoku_sabari", KESSOKU_SABARI, [])

# ---- 横もく: 閲覧=全熱中生+熱中サバリ / 投稿=本部のみ ----
YOKOMOKU_VIEW = NECCHU_ALL + NECCHU_SABARI_ALL
G("yokomoku", "横もく", "necchu_common", YOKOMOKU_VIEW, [], hashtag="横もく")

# ---- 入学式7.0 / 7.5: 閲覧=該当期の熱中生+熱中サバリ / 投稿=本部のみ ----
NY70 = NECCHU_PERIOD[1]["7.0"] + NECCHU_PERIOD[2]["7.0"] + NECCHU_PERIOD[3]["7.0"]
NY75 = NECCHU_PERIOD[1]["7.5"] + NECCHU_PERIOD[2]["7.5"] + NECCHU_PERIOD[3]["7.5"]
G("nyugaku70", "入学式7.0", "necchu_common_event",
  NY70 + NECCHU_SABARI_ALL, [], archived=True)  # §9
G("nyugaku75", "入学式7.5", "necchu_common_event",
  NY75 + NECCHU_SABARI_ALL, [])

# ---- ハッカソン 全体グループ & チームグループ ----
ACT_FOLDER = {"新ハ7.0": "act_niha70", "新ハ7.5": "act_niha75",
              "夏ハ": "act_natsuha", "チー開": "act_chikai"}
ACT_SHORT = {"新ハ7.0": "新ハ7.0", "新ハ7.5": "新ハ7.5", "夏ハ": "夏ハ", "チー開": "チー開"}
for act in ACTIVITIES:
    teams = ACTIVITY_TEAMS[act]
    arch_all = (act == "新ハ7.0")
    all_members = sorted({m for c in (1, 2, 3) for t in ("A", "B", "C") for m in teams[c][t]})
    # 全体グループ（活動フォルダ直下）。投稿は本部のみ。
    G(f"{ACT_FOLDER[act]}_zentai", ACTIVITY_ALL_NAME[act], ACT_FOLDER[act],
      all_members, [], archived=arch_all)
    # チームグループ（クラスフォルダ配下）。投稿は本部のみ。
    for cls in (1, 2, 3):
        for t in ("A", "B", "C"):
            members = teams[cls][t]
            name = f"{ACT_SHORT[act]}{CLASS_MARK[cls]}{t}"
            G(f"{ACT_FOLDER[act]}_c{cls}_{t}", name, f"{ACT_FOLDER[act]}_c{cls}",
              members, [], archived=arch_all)

# ---- 各POSSE 全体 / MU / イベント: 閲覧=該当クラスの熱中生+担当サバリ / 投稿=担当サバリ ----
for cls in (1, 2, 3):
    students = NECCHU_BY_CLASS[cls]
    sabari = NECCHU_SABARI_BY_CLASS[cls]
    view = students + sabari
    post = sabari
    mark = CLASS_MARK[cls]
    G(f"posse{cls}", f"POSSE{mark}", f"necchu_c{cls}", view, post)
    G(f"necchu{cls}_mu", f"熱中{mark}MU", f"necchu_c{cls}", view, post)
    # イベント
    G(f"kadai_support{cls}", f"課題サポート{mark}", f"necchu_c{cls}_event", view, post)
    # ウェルパ7.0: 学生側は 7.0期生のみ
    welpa_students = NECCHU_PERIOD[cls]["7.0"]
    G(f"welpa70_{cls}", f"ウェルパ7.0{mark}", f"necchu_c{cls}_event",
      welpa_students + sabari, post, archived=True)  # §9
    G(f"harbors_week{cls}", f"HarborSウィーク{mark}", f"necchu_c{cls}_event", view, post)
    G(f"natsu_dx{cls}", f"夏のDX{mark}", f"necchu_c{cls}_event", view, post)

# ---- 熱中サバリ ----
# 熱中サバリ全体: 閲覧・投稿=熱中サバリ
G("necchu_sabari_zentai", "熱中サバリ全体", "necchu_sabari",
  NECCHU_SABARI_ALL, NECCHU_SABARI_ALL)
# 熱中①②③サバリ&本部: 該当POSSE担当の熱中サバリ
for cls in (1, 2, 3):
    sabari = NECCHU_SABARI_BY_CLASS[cls]
    G(f"necchu{cls}_sabari_honbu", f"熱中{CLASS_MARK[cls]}サバリ&本部", "necchu_sabari",
      sabari, sabari)
# 熱中本部&代表: 各POSSEの熱中サバリ代表
reps = [NECCHU_REP[1], NECCHU_REP[2], NECCHU_REP[3]]
G("necchu_honbu_rep", "熱中本部&代表", "necchu_sabari", reps, reps)

# ---- 就活 ----
# 閲覧=結束5期 / 投稿=本部のみ
G("posse_shukatsu", "POSSE就活", "shukatsu", KESSOKU_5, [])

# group key -> id 採番
group_id = {}
for i, g in enumerate(groups, start=1):
    group_id[g["key"]] = i

# =====================================================================
# SQL 出力
# =====================================================================
SEEDS = Path(__file__).resolve().parents[1] / "seeds"

def write_folders():
    lines = []
    lines.append("-- 自動生成: supabase/scripts/gen_seed_2026.py")
    lines.append("-- 2026年度 フォルダ階層（親→子の順に登録）。")
    lines.append("-- term は新規登録時の定例グループ自動参加の判定に使う。子フォルダは親の term を引き継ぐ扱いのため、ターム直下のフォルダにだけ設定する。")
    lines.append("insert into public.folders (id, name, archived, parent_id, class_room_id, term) values")
    rows = []
    for key, name, parent, cls, arch, term in folders:
        pid = "null" if parent is None else str(folder_id[parent])
        cid = "null" if cls is None else str(cls)
        tm = "null" if term is None else f"'{term}'"
        rows.append((f"    ({folder_id[key]}, '{name}', {str(arch).lower()}, {pid}, {cid}, {tm})", key))
    for i, (sql, key) in enumerate(rows):
        sep = ";" if i == len(rows) - 1 else ","
        lines.append(f"{sql}{sep}  -- {key}")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.folders', 'id'), (select max(id) from public.folders));")
    (SEEDS / "07_folders.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

# グループの説明（groups.description は not null）。key は G() の第1引数。
GROUP_DESCRIPTIONS = {
    "posse_fes": "POSSEフェスに関する連絡を行うグループです",
    "posse_dojo": "POSSE道場に関する連絡を行うグループです",
    "harbors": "HarborSに関する連絡を行うグループです",
    "natsuha_zentai": "夏ハ全体に向けた連絡を行うグループです",
    "chikai_gasshuku": "チー開合宿に関する連絡を行うグループです",
    "commune": "commune養成の募集に関する連絡を行うグループです",
    "job_yousei": "Job養成の募集に関する連絡を行うグループです",
    "kessoku_zentai": "結束ターム生全体に向けた連絡を行うグループです",
    "kessoku_mu_zen": "結束タームのMU（前半）に関する連絡を行うグループです",
    "kessoku_mu_kou": "結束タームのMU（後半）に関する連絡を行うグループです",
    "kessoku_fuyu": "結束タームの冬バケに関する連絡を行うグループです",
    "kessoku_haru": "結束タームの春バケに関する連絡を行うグループです",
    "kessoku_welpa": "結束タームのウェルパに関する連絡を行うグループです",
    "kessoku_natsu": "結束タームの夏バケに関する連絡を行うグループです",
    "product_biz": "プロダクトビジネスカリキュラムに関する連絡を行うグループです",
    "select_curri": "選択カリキュラムに関する連絡を行うグループです",
    "sotsusei": "卒業制作に関する連絡を行うグループです",
    "kessoku_sabari_honbu": "結束タームのサバリと本部の連絡を行うグループです",
    "yokomoku": "横もくに関する連絡を行うグループです",
    "nyugaku70": "入学式7.0に関する連絡を行うグループです",
    "nyugaku75": "入学式7.5に関する連絡を行うグループです",
    "act_niha70_zentai": "新ハ7.0の参加者全体に向けた連絡を行うグループです",
    "act_niha70_c1_A": "新ハ7.0①Aチームの連絡を行うグループです",
    "act_niha70_c1_B": "新ハ7.0①Bチームの連絡を行うグループです",
    "act_niha70_c1_C": "新ハ7.0①Cチームの連絡を行うグループです",
    "act_niha70_c2_A": "新ハ7.0②Aチームの連絡を行うグループです",
    "act_niha70_c2_B": "新ハ7.0②Bチームの連絡を行うグループです",
    "act_niha70_c2_C": "新ハ7.0②Cチームの連絡を行うグループです",
    "act_niha70_c3_A": "新ハ7.0③Aチームの連絡を行うグループです",
    "act_niha70_c3_B": "新ハ7.0③Bチームの連絡を行うグループです",
    "act_niha70_c3_C": "新ハ7.0③Cチームの連絡を行うグループです",
    "act_niha75_zentai": "新ハ7.5の参加者全体に向けた連絡を行うグループです",
    "act_niha75_c1_A": "新ハ7.5①Aチームの連絡を行うグループです",
    "act_niha75_c1_B": "新ハ7.5①Bチームの連絡を行うグループです",
    "act_niha75_c1_C": "新ハ7.5①Cチームの連絡を行うグループです",
    "act_niha75_c2_A": "新ハ7.5②Aチームの連絡を行うグループです",
    "act_niha75_c2_B": "新ハ7.5②Bチームの連絡を行うグループです",
    "act_niha75_c2_C": "新ハ7.5②Cチームの連絡を行うグループです",
    "act_niha75_c3_A": "新ハ7.5③Aチームの連絡を行うグループです",
    "act_niha75_c3_B": "新ハ7.5③Bチームの連絡を行うグループです",
    "act_niha75_c3_C": "新ハ7.5③Cチームの連絡を行うグループです",
    "act_natsuha_zentai": "夏ハに参加する熱中ターム生全体に向けた連絡を行うグループです",
    "act_natsuha_c1_A": "夏ハ①Aチームの連絡を行うグループです",
    "act_natsuha_c1_B": "夏ハ①Bチームの連絡を行うグループです",
    "act_natsuha_c1_C": "夏ハ①Cチームの連絡を行うグループです",
    "act_natsuha_c2_A": "夏ハ②Aチームの連絡を行うグループです",
    "act_natsuha_c2_B": "夏ハ②Bチームの連絡を行うグループです",
    "act_natsuha_c2_C": "夏ハ②Cチームの連絡を行うグループです",
    "act_natsuha_c3_A": "夏ハ③Aチームの連絡を行うグループです",
    "act_natsuha_c3_B": "夏ハ③Bチームの連絡を行うグループです",
    "act_natsuha_c3_C": "夏ハ③Cチームの連絡を行うグループです",
    "act_chikai_zentai": "チー開の参加者全体に向けた連絡を行うグループです",
    "act_chikai_c1_A": "チー開①Aチームの連絡を行うグループです",
    "act_chikai_c1_B": "チー開①Bチームの連絡を行うグループです",
    "act_chikai_c1_C": "チー開①Cチームの連絡を行うグループです",
    "act_chikai_c2_A": "チー開②Aチームの連絡を行うグループです",
    "act_chikai_c2_B": "チー開②Bチームの連絡を行うグループです",
    "act_chikai_c2_C": "チー開②Cチームの連絡を行うグループです",
    "act_chikai_c3_A": "チー開③Aチームの連絡を行うグループです",
    "act_chikai_c3_B": "チー開③Bチームの連絡を行うグループです",
    "act_chikai_c3_C": "チー開③Cチームの連絡を行うグループです",
    "posse1": "POSSE①の熱中ターム生に向けた連絡を行うグループです",
    "necchu1_mu": "熱中①のMUに関する連絡を行うグループです",
    "kadai_support1": "熱中①の課題サポートに関する連絡を行うグループです",
    "welpa70_1": "熱中①のウェルパ7.0に関する連絡を行うグループです",
    "harbors_week1": "熱中①のHarborSウィークに関する連絡を行うグループです",
    "natsu_dx1": "熱中①の夏のDXに関する連絡を行うグループです",
    "posse2": "POSSE②の熱中ターム生に向けた連絡を行うグループです",
    "necchu2_mu": "熱中②のMUに関する連絡を行うグループです",
    "kadai_support2": "熱中②の課題サポートに関する連絡を行うグループです",
    "welpa70_2": "熱中②のウェルパ7.0に関する連絡を行うグループです",
    "harbors_week2": "熱中②のHarborSウィークに関する連絡を行うグループです",
    "natsu_dx2": "熱中②の夏のDXに関する連絡を行うグループです",
    "posse3": "POSSE③の熱中ターム生に向けた連絡を行うグループです",
    "necchu3_mu": "熱中③のMUに関する連絡を行うグループです",
    "kadai_support3": "熱中③の課題サポートに関する連絡を行うグループです",
    "welpa70_3": "熱中③のウェルパ7.0に関する連絡を行うグループです",
    "harbors_week3": "熱中③のHarborSウィークに関する連絡を行うグループです",
    "natsu_dx3": "熱中③の夏のDXに関する連絡を行うグループです",
    "necchu_sabari_zentai": "熱中タームのサバリ全体に向けた連絡を行うグループです",
    "necchu1_sabari_honbu": "熱中①のサバリと本部の連絡を行うグループです",
    "necchu2_sabari_honbu": "熱中②のサバリと本部の連絡を行うグループです",
    "necchu3_sabari_honbu": "熱中③のサバリと本部の連絡を行うグループです",
    "necchu_honbu_rep": "熱中タームの本部と代表の連絡を行うグループです",
    "posse_shukatsu": "POSSE生の就活に関する連絡を行うグループです",
}

# グループの分類（groups.category は not null）。key は G() の第1引数。
# 臨時グループのうち、投稿者が本部のみ → 本部系 / サバリも投稿できる → サバリ系。
GROUP_CATEGORIES = {
    "posse_fes": "temporary_headquarters_group",
    "posse_dojo": "temporary_headquarters_group",
    "harbors": "harbors",
    "natsuha_zentai": "temporary_headquarters_group",
    "chikai_gasshuku": "temporary_headquarters_group",
    "commune": "temporary_headquarters_group",
    "job_yousei": "temporary_headquarters_group",
    "kessoku_zentai": "posse_group",
    "kessoku_mu_zen": "mu",
    "kessoku_mu_kou": "mu",
    "kessoku_fuyu": "temporary_savari_group",
    "kessoku_haru": "temporary_savari_group",
    "kessoku_welpa": "temporary_savari_group",
    "kessoku_natsu": "temporary_savari_group",
    "product_biz": "posse_group",
    "select_curri": "posse_group",
    "sotsusei": "posse_group",
    "kessoku_sabari_honbu": "savari_group",
    "yokomoku": "yokomoku_group",
    "nyugaku70": "temporary_headquarters_group",
    "nyugaku75": "temporary_headquarters_group",
    "act_niha70_zentai": "temporary_headquarters_group",
    "act_niha70_c1_A": "temporary_headquarters_group",
    "act_niha70_c1_B": "temporary_headquarters_group",
    "act_niha70_c1_C": "temporary_headquarters_group",
    "act_niha70_c2_A": "temporary_headquarters_group",
    "act_niha70_c2_B": "temporary_headquarters_group",
    "act_niha70_c2_C": "temporary_headquarters_group",
    "act_niha70_c3_A": "temporary_headquarters_group",
    "act_niha70_c3_B": "temporary_headquarters_group",
    "act_niha70_c3_C": "temporary_headquarters_group",
    "act_niha75_zentai": "temporary_headquarters_group",
    "act_niha75_c1_A": "temporary_headquarters_group",
    "act_niha75_c1_B": "temporary_headquarters_group",
    "act_niha75_c1_C": "temporary_headquarters_group",
    "act_niha75_c2_A": "temporary_headquarters_group",
    "act_niha75_c2_B": "temporary_headquarters_group",
    "act_niha75_c2_C": "temporary_headquarters_group",
    "act_niha75_c3_A": "temporary_headquarters_group",
    "act_niha75_c3_B": "temporary_headquarters_group",
    "act_niha75_c3_C": "temporary_headquarters_group",
    "act_natsuha_zentai": "temporary_headquarters_group",
    "act_natsuha_c1_A": "temporary_headquarters_group",
    "act_natsuha_c1_B": "temporary_headquarters_group",
    "act_natsuha_c1_C": "temporary_headquarters_group",
    "act_natsuha_c2_A": "temporary_headquarters_group",
    "act_natsuha_c2_B": "temporary_headquarters_group",
    "act_natsuha_c2_C": "temporary_headquarters_group",
    "act_natsuha_c3_A": "temporary_headquarters_group",
    "act_natsuha_c3_B": "temporary_headquarters_group",
    "act_natsuha_c3_C": "temporary_headquarters_group",
    "act_chikai_zentai": "temporary_headquarters_group",
    "act_chikai_c1_A": "temporary_headquarters_group",
    "act_chikai_c1_B": "temporary_headquarters_group",
    "act_chikai_c1_C": "temporary_headquarters_group",
    "act_chikai_c2_A": "temporary_headquarters_group",
    "act_chikai_c2_B": "temporary_headquarters_group",
    "act_chikai_c2_C": "temporary_headquarters_group",
    "act_chikai_c3_A": "temporary_headquarters_group",
    "act_chikai_c3_B": "temporary_headquarters_group",
    "act_chikai_c3_C": "temporary_headquarters_group",
    "posse1": "posse_group",
    "necchu1_mu": "mu",
    "kadai_support1": "temporary_savari_group",
    "welpa70_1": "temporary_savari_group",
    "harbors_week1": "harbors",
    "natsu_dx1": "temporary_savari_group",
    "posse2": "posse_group",
    "necchu2_mu": "mu",
    "kadai_support2": "temporary_savari_group",
    "welpa70_2": "temporary_savari_group",
    "harbors_week2": "harbors",
    "natsu_dx2": "temporary_savari_group",
    "posse3": "posse_group",
    "necchu3_mu": "mu",
    "kadai_support3": "temporary_savari_group",
    "welpa70_3": "temporary_savari_group",
    "harbors_week3": "harbors",
    "natsu_dx3": "temporary_savari_group",
    "necchu_sabari_zentai": "savari_group",
    "necchu1_sabari_honbu": "savari_group",
    "necchu2_sabari_honbu": "savari_group",
    "necchu3_sabari_honbu": "savari_group",
    "necchu_honbu_rep": "savari_group",
    "posse_shukatsu": "posse_group",
}

# 活動期間（groups.starts_on / ends_on は not null）。
# 既定は年度の期間。臨時グループなど期間が異なるものだけ GROUP_PERIODS で個別に指定する。
DEFAULT_PERIOD = (f"{YEAR}-04-01", f"{YEAR + 1}-03-31")
GROUP_PERIODS = {
}

def write_groups():
    lines = []
    lines.append("-- 自動生成: supabase/scripts/gen_seed_2026.py")
    lines.append("-- 2026年度 グループ（folder_id は 07_folders.sql / created_by は本部代表）。")
    lines.append("insert into public.groups (id, name, hashtag, description, category, image_path, starts_on, ends_on, archived, folder_id, created_by) values")
    rows = []
    for g in groups:
        description = GROUP_DESCRIPTIONS[g["key"]]
        category = GROUP_CATEGORIES[g["key"]]
        starts_on, ends_on = GROUP_PERIODS.get(g["key"], DEFAULT_PERIOD)
        rows.append((
            f"    ({group_id[g['key']]}, '{g['name']}', '{g['hashtag']}', '{description}', '{category}', null, "
            f"'{starts_on}', '{ends_on}', {str(g['archived']).lower()}, "
            f"{folder_id[g['folder']]}, '{CREATED_BY}')", g["key"]
        ))
    for i, (sql, key) in enumerate(rows):
        sep = ";" if i == len(rows) - 1 else ","
        lines.append(f"{sql}{sep}  -- {key}")
    lines.append("")
    lines.append("select setval(pg_get_serial_sequence('public.groups', 'id'), (select max(id) from public.groups));")
    (SEEDS / "08_groups.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")

def write_user_groups():
    lines = []
    lines.append("-- 自動生成: supabase/scripts/gen_seed_2026.py")
    lines.append("-- 所属・投稿権限。投稿者(can_post=true)は閲覧も兼ねるため重複登録しない。")
    lines.append("insert into public.user_groups (user_id, group_id, can_post) values")
    rows = []
    for g in groups:
        gid = group_id[g["key"]]
        post = set(g["post"])
        view_only = set(g["view"]) - post  # 投稿者は閲覧へ重複させない
        for u in sorted(post):
            rows.append((f"    ('{uid(u)}'::uuid, {gid}, true)", g["key"]))
        for u in sorted(view_only):
            rows.append((f"    ('{uid(u)}'::uuid, {gid}, false)", g["key"]))
    for i, (sql, key) in enumerate(rows):
        sep = ";" if i == len(rows) - 1 else ","
        lines.append(f"{sql}{sep}  -- {key}")
    (SEEDS / "09_user_groups.sql").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return len(rows)

if __name__ == "__main__":
    write_folders()
    write_groups()
    n = write_user_groups()
    # サマリ出力
    print(f"folders: {len(folders)}")
    print(f"groups: {len(groups)}")
    print(f"user_groups rows: {n}")
    # group key -> id を参照用に出力（notices 調整に使う）
    print("--- group_id map ---")
    for g in groups:
        print(f"{group_id[g['key']]}\t{g['key']}\t{g['name']}\tarchived={g['archived']}\tview={len(g['view'])}\tpost={len(g['post'])}")
