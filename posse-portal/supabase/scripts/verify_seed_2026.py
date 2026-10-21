#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
2026年度 seed の静的検証（§11 の各項目）。
生成 config（gen_seed_2026 と同一ロジックを import）と、手書き seed(10/12/13/15) を
突き合わせ、FK・メンバーシップ不変条件・権限ルールを検査する。DB は使わない。
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_seed_2026 as cfg  # 生成ロジックを再利用

SEEDS = Path(__file__).resolve().parents[1] / "seeds"
errors = []
def check(cond, msg):
    if not cond:
        errors.append(msg)

# ---- グループ/フォルダ/所属を config から再構築 ----
gid = cfg.group_id
fid = cfg.folder_id
groups_by_id = {gid[g["key"]]: g for g in cfg.groups}

# user_groups: group_id -> {user: can_post}
ug = {}
for g in cfg.groups:
    g_id = gid[g["key"]]
    post = set(g["post"])
    view_only = set(g["view"]) - post
    m = {}
    for u in post:
        m[u] = True
    for u in view_only:
        m[u] = False
    ug[g_id] = m

members_of = {g_id: set(m.keys()) for g_id, m in ug.items()}
posters_of = {g_id: {u for u, p in m.items() if p} for g_id, m in ug.items()}

# ---- §11: グループ名の重複なし ----
names = [g["name"] for g in cfg.groups]
check(len(names) == len(set(names)), f"グループ名重複: {[n for n in names if names.count(n) > 1]}")

# ---- §11: 各ハッカソン活動に 全体1 + チーム9 ----
for act, folkey in cfg.ACT_FOLDER.items():
    zen = [g for g in cfg.groups if g["key"] == f"{folkey}_zentai"]
    teams = [g for g in cfg.groups if g["key"].startswith(f"{folkey}_c")]
    check(len(zen) == 1, f"{act}: 全体グループが1でない({len(zen)})")
    check(len(teams) == 9, f"{act}: チームグループが9でない({len(teams)})")

# ---- §11: user_groups 重複なし（同一 user+group が2回出ない） ----
for g_id, m in ug.items():
    # m は dict なので構造上重複不可。投稿者と閲覧のみの積集合が空であることを確認。
    post = posters_of[g_id]
    viewonly = members_of[g_id] - post
    check(len(post & viewonly) == 0, f"group {g_id}: 投稿者と閲覧のみが重複")

# ---- §7: 同一活動でチーム重複所属なし / 全体に全参加者 ----
for act in cfg.ACTIVITIES:
    teams = cfg.ACTIVITY_TEAMS[act]
    seen = {}
    allp = set()
    for c in (1, 2, 3):
        for t in ("A", "B", "C"):
            for u in teams[c][t]:
                check(u not in seen, f"{act}: user {u} が複数チームに所属({seen.get(u)} と {c}{t})")
                seen[u] = f"{c}{t}"
                allp.add(u)
    # 全体グループ members ⊇ 全参加者
    zen_id = gid[f"{cfg.ACT_FOLDER[act]}_zentai"]
    check(allp <= members_of[zen_id], f"{act}: 全体グループに全参加者が含まれない")

# 本部は user_groups に所属しないが、ロールにより全グループを閲覧・投稿できる。
HONBU = set(cfg.HONBU)
SABARI = set(cfg.NECCHU_SABARI_ALL) | set(cfg.KESSOKU_SABARI)
def can_view(user, g_id):
    return user in HONBU or user in members_of.get(g_id, set())

# ---- §6 チームグループ: メンバー = チーム参加者（他チーム参加者は含まない） ----
for act in cfg.ACTIVITIES:
    teams = cfg.ACTIVITY_TEAMS[act]
    # この活動の全参加者（どのチームか）
    participant_team = {}
    for c in (1, 2, 3):
        for t in ("A", "B", "C"):
            for u in teams[c][t]:
                participant_team[u] = (c, t)
    for c in (1, 2, 3):
        for t in ("A", "B", "C"):
            gkey = f"{cfg.ACT_FOLDER[act]}_c{c}_{t}"
            g_id = gid[gkey]
            expected = set(teams[c][t])
            check(members_of[g_id] == expected,
                  f"{gkey}: メンバーが『チーム参加者』と一致しない: 余分={members_of[g_id]-expected} 不足={expected-members_of[g_id]}")
            # 他チームの参加者が混入していないこと
            others = {u for u, (cc, tt) in participant_team.items()
                      if (cc, tt) != (c, t)}
            check(len(members_of[g_id] & others) == 0,
                  f"{gkey}: 他チーム参加者が混入: {members_of[g_id] & others}")

# ---- 本部は user_groups に所属しない（本部としてだけ入っている行がない） ----
# 本部の人でも、学生・サバリとして在籍するグループには所属してよい。
non_honbu_role_members = set(cfg.NECCHU_ALL) | set(cfg.KESSOKU_4) | set(cfg.KESSOKU_5) | SABARI
for g_id, members in members_of.items():
    extra = (members & HONBU) - non_honbu_role_members
    check(len(extra) == 0, f"group {g_id}: 本部としてだけ所属している user がいる: {extra}")

# ---- §6 就活: 閲覧=結束5期 / 投稿は本部のみ（所属としての投稿者なし） ----
job_id = gid["posse_shukatsu"]
check(posters_of[job_id] == set(), f"就活に所属としての投稿者がいる: {posters_of[job_id]}")
check(members_of[job_id] == set(cfg.KESSOKU_5), f"就活の閲覧対象が不正: {members_of[job_id]}")

# ---- §6 結束サバリ&本部: サバリは閲覧のみ、投稿は本部のみ ----
ks_id = gid["kessoku_sabari_honbu"]
check(posters_of[ks_id] == set(), f"結束サバリ&本部: 所属としての投稿者がいる: {posters_of[ks_id]}")
for u in cfg.KESSOKU_SABARI:
    check(u in members_of[ks_id] and not ug[ks_id][u], f"結束サバリ&本部: サバリ{u}が閲覧のみでない")

# ---- §8 熱中サバリ代表: 本部兼任していない ----
for cls, rep in cfg.NECCHU_REP.items():
    check(rep not in HONBU, f"熱中サバリ代表 {rep}(class{cls}) が本部を兼任している")
    check(rep in cfg.NECCHU_SABARI_BY_CLASS[cls], f"代表 {rep} が class{cls} の熱中サバリでない")

# ---- §9 アーカイブ対象の確認 ----
expected_archived_keys = {
    "act_niha70_zentai",
    "act_niha70_c1_A", "act_niha70_c1_B", "act_niha70_c1_C",
    "act_niha70_c2_A", "act_niha70_c2_B", "act_niha70_c2_C",
    "act_niha70_c3_A", "act_niha70_c3_B", "act_niha70_c3_C",
    "nyugaku70", "welpa70_1", "welpa70_2", "welpa70_3",
    "kessoku_welpa", "kessoku_haru",
}
actual_archived = {g["key"] for g in cfg.groups if g["archived"]}
check(actual_archived == expected_archived_keys,
      f"アーカイブグループ不一致: 余分={actual_archived - expected_archived_keys} 不足={expected_archived_keys - actual_archived}")
# 新ハ7.0フォルダ+配下①②③フォルダ archived
arch_folders = {k for (k, _n, _p, _c, a) in cfg.folders if a}
check(arch_folders == {"act_niha70", "act_niha70_c1", "act_niha70_c2", "act_niha70_c3"},
      f"アーカイブフォルダ不一致: {arch_folders}")

# ---- §6 ウェルパ7.0 学生側は7.0期のみ ----
for cls in (1, 2, 3):
    wid = gid[f"welpa70_{cls}"]
    students = members_of[wid] - set(cfg.NECCHU_SABARI_BY_CLASS[cls])
    check(students == set(cfg.NECCHU_PERIOD[cls]["7.0"]),
          f"ウェルパ7.0 class{cls}: 学生が7.0期のみでない: {students}")

# ---- 手書き seed(10/12/13/15) の FK & メンバーシップ検査 ----
def parse_rows(path, pattern):
    text = (SEEDS / path).read_text(encoding="utf-8")
    return re.findall(pattern, text)

# notices: (id, group_id, author_uuid, role_id)
# role_id: 1=サバリ / 2=本部
notice_group = {}
notice_author = {}
notice_role = {}
for m in re.finditer(r"\((\d+),\s*'[^']*',\s*E'.*?',\s*(\d+),\s*'([0-9a-f-]+)',\s*(\d+)",
                     (SEEDS / "10_notices.sql").read_text(encoding="utf-8"), re.S):
    nid, g_id, author, role = int(m.group(1)), int(m.group(2)), m.group(3), int(m.group(4))
    notice_group[nid] = g_id
    notice_author[nid] = int(author.split("-")[-1])
    notice_role[nid] = role
check(len(notice_group) == 18, f"notices 件数が18でない: {len(notice_group)}")
# 本部として投稿: author が本部ロールを持つ（全グループに投稿可）
# サバリとして投稿: author がサバリロールを持ち、group の投稿者(can_post=true)
for nid, g_id in notice_group.items():
    check(g_id in members_of, f"notice {nid}: group {g_id} が存在しない")
    au = notice_author[nid]
    role = notice_role[nid]
    if role == 2:
        check(au in HONBU, f"notice {nid}: 本部として投稿した author {au} が本部でない")
    elif role == 1:
        check(au in SABARI, f"notice {nid}: サバリとして投稿した author {au} がサバリでない")
        check(au in posters_of.get(g_id, set()), f"notice {nid}: author {au} が group {g_id} の投稿者でない")
    else:
        check(False, f"notice {nid}: 発信ロールとして使えない role_id {role}")

# comments: (notice_id, author)
for m in re.finditer(r"\(\d+,\s*(\d+),\s*'([0-9a-f-]+)'", (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")):
    nid, author = int(m.group(1)), int(m.group(2).split("-")[-1])
    g_id = notice_group.get(nid)
    check(g_id is not None, f"comment: notice {nid} が存在しない")
    check(can_view(author, g_id), f"comment on notice {nid}: author {author} が group {g_id} を閲覧できない")

# reads: (notice_id, user)
for m in re.finditer(r"\((\d+),\s*'([0-9a-f-]+)'", (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")):
    nid, user = int(m.group(1)), int(m.group(2).split("-")[-1])
    g_id = notice_group.get(nid)
    check(g_id is not None, f"read: notice {nid} が存在しない")
    check(can_view(user, g_id), f"read notice {nid}: user {user} が group {g_id} を閲覧できない")

# tasks: (id, notice_id)
task_notice = {}
for m in re.finditer(r"\((\d+),\s*(\d+),\s*'", (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")):
    task_notice[int(m.group(1))] = int(m.group(2))
# submissions: (task_id, user)
for m in re.finditer(r"\((\d+),\s*'([0-9a-f-]+)'", (SEEDS / "15_task_submissions.sql").read_text(encoding="utf-8")):
    tid, user = int(m.group(1)), int(m.group(2).split("-")[-1])
    nid = task_notice.get(tid)
    check(nid is not None, f"submission: task {tid} が存在しない")
    g_id = notice_group.get(nid)
    check(can_view(user, g_id), f"submission task {tid}: user {user} が group {g_id} を閲覧できない")

# ---- user_id FK: 全ての user は 1..80 ----
all_users = set(range(1, 81))
for g_id, m in ug.items():
    for u in m:
        check(u in all_users, f"group {g_id}: 未知のuser {u}")

# ---- 結果出力 ----
if errors:
    print(f"NG: {len(errors)} 件の問題")
    for e in errors:
        print("  -", e)
    sys.exit(1)
else:
    print("OK: 全チェック合格")
    # サマリ
    archived_groups = [g for g in cfg.groups if g["archived"]]
    print(f"folders={len(cfg.folders)} groups={len(cfg.groups)} archived_groups={len(archived_groups)}")
    print(f"熱中サバリ代表={list(cfg.NECCHU_REP.values())}")
