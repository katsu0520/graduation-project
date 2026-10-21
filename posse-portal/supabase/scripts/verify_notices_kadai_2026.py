#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
課題サポート seed（notices/comments/reads + user_groups, groups 60/61/66/67/72/73）の静的検証。
08/09/10/12/13/14 を直接パースし、課題サポート行のみ対象に
FK・重複・権限・日時・件数(7.0各4/7.5各3/計21/タスク0)・POSSE混在なし・担当一貫を検査。
他グループ(notice1-34/task1-21)無傷も確認。基準日 2026-10-19。
"""
import re
from datetime import datetime
from pathlib import Path

SEEDS = Path("supabase/seeds")
BASE = datetime(2026, 10, 19, 23, 59, 59)
errors, warns = [], []
def chk(c, m):
    if not c: errors.append(m)
def pdt(s):
    return datetime.strptime(s[:19], "%Y-%m-%d %H:%M:%S")

HONBU = {1,21,41,61,62,66,67,68,71,72,73,74,75}
SABARI = {1,2,3,21,22,23,41,42,43,61,62,63,64,65}
# group -> (pn, period70?, 生徒range, サバリ)
GRP = {
    60: (1, True,  range(1, 21),  {1,2,3}),
    61: (1, False, range(1, 21),  {1,2,3}),
    66: (2, True,  range(21, 41), {21,22,23}),
    67: (2, False, range(21, 41), {21,22,23}),
    72: (3, True,  range(41, 61), {41,42,43}),
    73: (3, False, range(41, 61), {41,42,43}),
}
TARGET = set(GRP)
EXPECT_ARCH = {60: True, 61: False, 66: True, 67: False, 72: True, 73: False}

# ---- 08_groups ----
g_txt = (SEEDS / "08_groups.sql").read_text(encoding="utf-8")
for mm in re.finditer(r"\((\d+), '(課題サポート[^']*)', '[^']*', '[^']*', '(\w+)', null, '([\d-]+)', '([\d-]+)', (true|false),", g_txt):
    gid = int(mm.group(1))
    if gid in TARGET:
        chk((mm.group(6) == "true") == EXPECT_ARCH[gid], "group %d archived=%s 期待=%s" % (gid, mm.group(6), EXPECT_ARCH[gid]))

# ---- 09_user_groups ----
ug = (SEEDS / "09_user_groups.sql").read_text(encoding="utf-8")
members = {g: set() for g in TARGET}
posters = {g: set() for g in TARGET}
for mm in re.finditer(r"'00000000-0000-0000-0000-0000000000(\d+)'::uuid,\s*(\d+),\s*(true|false)\)", ug):
    u = int(mm.group(1)); g = int(mm.group(2)); cp = mm.group(3) == "true"
    if g in TARGET:
        members[g].add(u)
        if cp: posters[g].add(u)
for g, (pn, _p70, students, sab) in GRP.items():
    chk(members[g] == set(students), "group %d members不一致: 余分=%s 不足=%s" % (g, members[g]-set(students), set(students)-members[g]))
    chk(posters[g] == sab, "group %d posters不一致: %s (自POSSEサバリ%s)" % (g, posters[g], sab))
    # 他POSSEのユーザーが混ざっていない
    other = set(range(1, 81)) - set(students)
    chk(len(members[g] & other) == 0, "group %d に他POSSEユーザー混在: %s" % (g, members[g] & other))

def can_view(u, g):
    return u in HONBU or u in members.get(g, set())

# ---- 10_notices ----
n_txt = (SEEDS / "10_notices.sql").read_text(encoding="utf-8")
ng, na, nr, ncd, nbody, ntitle = {}, {}, {}, {}, {}, {}
for mm in re.finditer(r"\((\d+), '([^']*)', E'(.*?)', (?:true|false), (\d+), '00000000-0000-0000-0000-0000000000(\d+)', (\d+), '([^']+)',", n_txt, re.S):
    nid = int(mm.group(1)); title = mm.group(2); body = mm.group(3); g = int(mm.group(4)); au = int(mm.group(5)); role = int(mm.group(6)); created = mm.group(7)
    if g not in TARGET: continue
    ng[nid] = g; na[nid] = au; nr[nid] = role; ncd[nid] = pdt(created); nbody[nid] = body; ntitle[nid] = title
chk(len(ng) == 21, "課題サポート notice件数が21でない: %d" % len(ng))
# 7.0各4/7.5各3
from collections import Counter
cnt = Counter(ng.values())
for g, (pn, p70, _s, _sab) in GRP.items():
    exp = 4 if p70 else 3
    chk(cnt.get(g, 0) == exp, "group %d のお知らせが%d件(期待%d)" % (g, cnt.get(g, 0), exp))
for nid, g in ng.items():
    pn, _p70, _s, sab = GRP[g]
    chk(nr[nid] == 1, "notice %d role!=1(サバリ): %d" % (nid, nr[nid]))
    chk(na[nid] in sab, "notice %d author %d が自POSSE%dサバリでない" % (nid, na[nid], pn))
    chk(na[nid] in posters[g], "notice %d author %d が group %d の投稿者でない" % (nid, na[nid], g))
    # POSSE混在: 本文のPOSSE番号・他POSSEサバリ混在がないか
    mark = {1:"①",2:"②",3:"③"}[pn]
    others = {1:["②","③"],2:["①","③"],3:["①","②"]}[pn]
    # 本文に他POSSEの番号表記(POSSE①等)や担当user混在が無いか(担当userは本文に user番号で記載)
    other_sab = (SABARI - sab)
    for ou in other_sab:
        chk(("user%02d" % ou) not in nbody[nid], "notice %d に他POSSEサバリ user%02d 混在" % (nid, ou))

# ---- 14_tasks: 課題サポートnoticeにタスクが無い ----
t_txt = (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")
ks_tasks = [(int(a), int(b)) for a, b in re.findall(r"\n    \((\d+), (\d+), '", t_txt) if int(b) in ng]
chk(len(ks_tasks) == 0, "課題サポートのお知らせにタスクが付いている: %s" % ks_tasks)

# ---- 12_comments ----
c_txt = (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")
comments = []
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', E'.*?', '([^']+)',", c_txt, re.S):
    nid = int(mm.group(1)); au = int(mm.group(2)); created = pdt(mm.group(3))
    if nid not in ng: continue
    comments.append((nid, au, created))
chk(18 <= len(comments) <= 24, "課題サポートコメントが18〜24でない: %d" % len(comments))
for nid, au, created in comments:
    g = ng[nid]; pn = GRP[g][0]
    chk(can_view(au, g), "comment notice %d: author %d 閲覧不可(group %d)" % (nid, au, g))
    chk(created <= BASE, "comment notice %d: %s 基準日超" % (nid, created))
    chk(created >= ncd[nid], "comment notice %d: 投稿前 %s" % (nid, created))

# ---- 13_reads ----
r_txt = (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")
reads = set()
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", r_txt):
    nid = int(mm.group(1)); u = int(mm.group(2)); at = pdt(mm.group(3))
    if nid not in ng: continue
    g = ng[nid]
    chk(can_view(u, g), "read notice %d: user %d 閲覧不可(group %d)" % (nid, u, g))
    chk(at <= BASE, "read notice %d user %d: %s 基準日超" % (nid, u, at))
    chk(at >= ncd[nid], "read notice %d user %d: 投稿前 %s" % (nid, u, at))
    chk((nid, u) not in reads, "read 重複 %d %d" % (nid, u))
    reads.add((nid, u))

# コメント者(非サバリ)はそのnoticeを既読
for nid, au, created in comments:
    if au in SABARI or au in HONBU:
        continue
    chk((nid, au) in reads, "comment author %d が notice %d を既読にしていない" % (au, nid))

# ---- 7.5期生(18-20/38-40/58-60)に5〜6月(7.0)の既読・コメント履歴がない ----
P75 = set(range(18, 21)) | set(range(38, 41)) | set(range(58, 61))
def is_70(nid): return GRP[ng[nid]][1]  # period70?
for nid, au, created in comments:
    if is_70(nid):
        chk(au not in P75, "7.5期生 %d が7.0のコメントをしている notice %d" % (au, nid))
for (nid, u) in reads:
    if is_70(nid):
        chk(u not in P75, "7.5期生 %d が7.0の既読を持っている notice %d" % (u, nid))

# ---- 他グループ無傷: notice1-34 / task1-21 ----
all_n = set(int(x) for x in re.findall(r"\n    \((\d+), '", n_txt))
for i in range(1, 35):
    chk(i in all_n, "他グループ notice %d が消えている" % i)
all_t = set(int(x) for x in re.findall(r"\n    \((\d+), \d+, '", t_txt))
for i in range(1, 22):
    chk(i in all_t, "他グループ task %d が消えている" % i)

print("課題サポート seeds チェック結果")
print("  notices=%d tasks(KS)=%d comments=%d reads=%d" % (len(ng), len(ks_tasks), len(comments), len(reads)))
print("  per-group notices:", dict(sorted(cnt.items())))
print("  他グループ notice1-34/task1-21 存在: OK")
if warns:
    print("WARN:", warns)
if errors:
    print("NG %d:" % len(errors))
    for e in errors: print("  -", e)
    import sys; sys.exit(1)
print("OK: 全チェック合格")
