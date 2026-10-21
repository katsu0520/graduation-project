#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
横もく seed（notices/tasks/comments/reads/submissions + user_groups）の静的検証。
08/09/10/12/13/14/15 を直接パースし、横もく(group14/15)の行のみを対象に
FK・重複・権限・日時整合・代表6状態を検査する。基準日 2026-10-19。DBは使わない。
"""
import re
from datetime import datetime
from pathlib import Path

SEEDS = Path("supabase/seeds")
BASE = datetime(2026, 10, 19, 23, 59, 59)
errors = []
warns = []
def chk(c, m):
    if not c:
        errors.append(m)
def parse_dt(s):
    return datetime.strptime(s[:19], "%Y-%m-%d %H:%M:%S")

HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}
G_ZEN, G_KOU = 14, 15
TARGET = {G_ZEN, G_KOU}

# ---- 08_groups: 横もくの archived/期間 ----
g_txt = (SEEDS / "08_groups.sql").read_text(encoding="utf-8")
ginfo = {}
for m in re.finditer(r"\((\d+), '(横もく[^']*)', '[^']*', '[^']*', '(\w+)', null, '([\d-]+)', '([\d-]+)', (true|false),", g_txt):
    gid = int(m.group(1)); ginfo[gid] = (m.group(2), m.group(4), m.group(5), m.group(6) == "true")
chk(G_ZEN in ginfo and ginfo[G_ZEN][3] is True, "横もく前期(14)が archived でない")
chk(G_KOU in ginfo and ginfo[G_KOU][3] is False, "横もく後期(15)が active でない")
chk(ginfo.get(G_ZEN, (None,))[0].startswith("横もく_前期"), "group14 が横もく前期でない")
chk(ginfo.get(G_KOU, (None,))[0].startswith("横もく_後期"), "group15 が横もく後期でない")

# ---- 09_user_groups: 横もくメンバー/投稿者 ----
ug_txt = (SEEDS / "09_user_groups.sql").read_text(encoding="utf-8")
members = {g: set() for g in TARGET}
posters = {g: set() for g in TARGET}
for m in re.finditer(r"'00000000-0000-0000-0000-0000000000(\d+)'::uuid,\s*(\d+),\s*(true|false)\)", ug_txt):
    u = int(m.group(1)); g = int(m.group(2)); cp = m.group(3) == "true"
    if g in TARGET:
        members[g].add(u)
        if cp:
            posters[g].add(u)
EXPECT = set(range(1, 61))  # 熱中メンバー(1-60)
for g in TARGET:
    chk(members[g] == EXPECT, "group %d members不一致: 余分=%s 不足=%s" %
        (g, members[g] - EXPECT, EXPECT - members[g]))
    chk(posters[g] == set(), "group %d に投稿者(can_post=true)がいる: %s (投稿は本部のみ)" % (g, posters[g]))
def can_view(u, g):
    return u in HONBU or u in members.get(g, set())

# ---- 10_notices: 横もく notices のみ ----
n_txt = (SEEDS / "10_notices.sql").read_text(encoding="utf-8")
ng = {}; na = {}; nr = {}; nc = {}
for m in re.finditer(r"\((\d+), '[^']*', E'.*?', (?:true|false), (\d+), '00000000-0000-0000-0000-0000000000(\d+)', (\d+), '([^']+)',", n_txt, re.S):
    nid = int(m.group(1)); g = int(m.group(2)); au = int(m.group(3)); role = int(m.group(4)); created = m.group(5)
    if g not in TARGET:
        continue
    ng[nid] = g; na[nid] = au; nr[nid] = role; nc[nid] = parse_dt(created)
chk(len(ng) == 6, "横もく notice件数が6でない: %d" % len(ng))
# 前期3件/後期3件
zen = [n for n, g in ng.items() if g == G_ZEN]
kou = [n for n, g in ng.items() if g == G_KOU]
chk(len(zen) == 3, "横もく前期のお知らせが3件でない: %d" % len(zen))
chk(len(kou) == 3, "横もく後期のお知らせが3件でない: %d" % len(kou))
for nid in ng:
    chk(nr[nid] == 2, "notice %d role_id=%d (本部=2のはず)" % (nid, nr[nid]))
    chk(na[nid] in HONBU, "notice %d author %d が本部でない" % (nid, na[nid]))

# ---- 14_tasks: 横もくタスクのみ ----
t_txt = (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")
tn = {}; td = {}; treq = {}
for m in re.finditer(r"\((\d+), (\d+), '[^']*', '([^']*)', '([^']+)', '[^']*', (true|false)\)", t_txt):
    tid = int(m.group(1)); nid = int(m.group(2)); body = m.group(3); due = m.group(4); req = m.group(5) == "true"
    if nid not in ng:
        continue
    tn[tid] = nid; td[tid] = parse_dt(due); treq[tid] = req
chk(len(tn) == 4, "横もく task件数が4でない: %d" % len(tn))
for tid, nid in tn.items():
    chk(td[tid] > nc[nid], "task %d 期限がnotice投稿より前" % tid)
# 必須2(予定入力)/任意2(振り返り)
req_cnt = sum(1 for t in tn if treq[t])
chk(req_cnt == 2, "横もく必須タスクが2でない: %d" % req_cnt)
chk(len(tn) - req_cnt == 2, "横もく任意タスクが2でない")

# ---- 12_notice_comments: 横もくのみ ----
c_txt = (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")
comments = []
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', E'.*?', '([^']+)',", c_txt, re.S):
    nid = int(m.group(1)); au = int(m.group(2)); created = parse_dt(m.group(3))
    if nid not in ng:
        continue
    comments.append((nid, au, created))
for nid, au, created in comments:
    chk(can_view(au, ng[nid]), "comment on notice %d: author %d 閲覧不可(group %d)" % (nid, au, ng[nid]))
    chk(created <= BASE, "comment on notice %d: %s が基準日超" % (nid, created))
    chk(created >= nc[nid], "comment on notice %d: 投稿前 %s" % (nid, created))

# ---- 13_notice_reads: 横もくのみ ----
r_txt = (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")
reads = set()
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", r_txt):
    nid = int(m.group(1)); u = int(m.group(2)); at = parse_dt(m.group(3))
    if nid not in ng:
        continue
    chk(can_view(u, ng[nid]), "read notice %d: user %d 閲覧不可(group %d)" % (nid, u, ng[nid]))
    chk(at <= BASE, "read notice %d user %d: %s 基準日超" % (nid, u, at))
    chk(at >= nc[nid], "read notice %d user %d: 投稿前 %s" % (nid, u, at))
    chk((nid, u) not in reads, "read 重複 notice %d user %d" % (nid, u))
    reads.add((nid, u))

# ---- 15_task_submissions: 横もくのみ ----
s_txt = (SEEDS / "15_task_submissions.sql").read_text(encoding="utf-8")
subs = set()
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", s_txt):
    tid = int(m.group(1)); u = int(m.group(2)); at = parse_dt(m.group(3))
    if tid not in tn:
        continue
    nid = tn[tid]
    chk(can_view(u, ng[nid]), "submission task %d: user %d 閲覧不可(group %d)" % (tid, u, ng[nid]))
    chk(at <= BASE, "submission task %d user %d: %s 基準日超" % (tid, u, at))
    chk(at >= nc[nid], "submission task %d user %d: 公開前 %s" % (tid, u, at))
    chk((tid, u) not in subs, "submission 重複 task %d user %d" % (tid, u))
    subs.add((tid, u))
    if (nid, u) not in reads:
        warns.append("submission task %d user %d: 同notice %d の既読がない" % (tid, u, nid))

# ---- notice/task の slot 特定（投稿日時で判別） ----
# 前期: z1=09-07, z2=09-09, z3=09-10 / 後期: k1=10-06, k2=10-09, k3=10-13
slot_by_created = {
    "2026-09-07 12:00:00": "z1", "2026-09-09 12:00:00": "z2", "2026-09-10 22:15:00": "z3",
    "2026-10-06 12:00:00": "k1", "2026-10-09 12:00:00": "k2", "2026-10-13 22:15:00": "k3",
}
nid_of_slot = {}
for nid in ng:
    key = nc[nid].strftime("%Y-%m-%d %H:%M:%S")
    if key in slot_by_created:
        nid_of_slot[slot_by_created[key]] = nid
for s in ("z1", "z2", "z3", "k1", "k2", "k3"):
    chk(s in nid_of_slot, "slot %s のnoticeが見つからない" % s)
# task slot: z1,z3,k1,k3 がタスクを持つ
tid_of_slot = {}
for tid, nid in tn.items():
    for s, sn in nid_of_slot.items():
        if sn == nid:
            tid_of_slot[s] = tid
for s in ("z1", "z3", "k1", "k3"):
    chk(s in tid_of_slot, "slot %s のtaskが見つからない" % s)

def hr(slot, u): return (nid_of_slot[slot], u) in reads
def hs(slot, u): return (tid_of_slot[slot], u) in subs

# ---- 代表6状態 ----
# user04: 期限内に提出済みの予定入力(z1必須 due09-08)
chk(hr("z1", 4) and hs("z1", 4), "状態(予定入力提出済 user4)不成立")
# user05: 既読だが未提出の予定入力(z1)
chk(hr("z1", 5) and not hs("z1", 5), "状態(予定入力既読未提出 user5)不成立")
# user06: 期限超過かつ未提出の必須(k1 due10-08<基準日)
chk(hr("k1", 6) and not hs("k1", 6), "状態(必須期限超過未提出 user6)不成立")
chk(td[tid_of_slot["k1"]] < BASE, "k1必須が期限超過になっていない")
# user07: 期限前かつ提出済みの振り返り(k3任意 due10-21>基準日)
chk(hr("k3", 7) and hs("k3", 7), "状態(振り返り期限前提出済 user7)不成立")
chk(td[tid_of_slot["k3"]] > BASE, "k3が期限前(未来)でない")
# user08: 期限前かつ未提出の振り返り(k3)
chk(hr("k3", 8) and not hs("k3", 8), "状態(振り返り期限前未提出 user8)不成立")
# user09: 未読のお知らせ（横もくに既読行なし）
chk(not any(u == 9 for (_n, u) in reads), "状態(未読 user9)不成立: 既読行あり")

# ---- 欠席コメント者に その回の振り返り提出を付けない ----
# 欠席コメント: z2(user7), k2(user12) が「欠席」文言
absent = {}
for nid, au, created in comments:
    # 本文は再パースが面倒なので、投稿者と欠席スロットの既知対応で確認
    pass
# z3振り返り(task)提出者に、z2欠席コメント者が含まれないこと / k3振り返りにk2欠席者が含まれない
# 既知: z2欠席=user7, k2欠席=user12
z3_submitters = {u for (t, u) in subs if t == tid_of_slot.get("z3")}
k3_submitters = {u for (t, u) in subs if t == tid_of_slot.get("k3")}
chk(7 not in z3_submitters, "前期欠席者 user7 に前期振り返り提出が付いている")
chk(12 not in k3_submitters, "後期欠席者 user12 に後期振り返り提出が付いている")

# ---- 他グループ(熱中MU=group4-9)が壊れていないか: notice1-18/task1-12 の存在 ----
all_notice_ids = set(int(x) for x in re.findall(r"\n    \((\d+), '", n_txt))
for i in range(1, 19):
    chk(i in all_notice_ids, "熱中MU notice %d が消えている" % i)
all_task_ids = set(int(x) for x in re.findall(r"\n    \((\d+), \d+, '", t_txt))
for i in range(1, 13):
    chk(i in all_task_ids, "熱中MU task %d が消えている" % i)

print("横もく seeds チェック結果")
print("  notices=%d (前期%d/後期%d) tasks=%d comments=%d reads=%d subs=%d"
      % (len(ng), len(zen), len(kou), len(tn), len(comments), len(reads), len(subs)))
from collections import Counter
print("  per-group comments:", dict(sorted(Counter(ng[nid] for nid, _a, _t in comments).items())))
print("  熱中MU notice1-18/task1-12 存在: OK")
if warns:
    print("WARN %d:" % len(warns))
    for w in warns: print("  -", w)
if errors:
    print("NG %d:" % len(errors))
    for e in errors: print("  -", e)
    import sys; sys.exit(1)
print("OK: 全チェック合格")
