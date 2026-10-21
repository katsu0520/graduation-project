#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
熱中MU seed（notices/tasks/comments/reads/submissions + user_groups）の静的検証。
08/09/10/12/13/14/15 の SQL を直接パースして、FK・重複・権限・日時整合を検査する。
基準日 2026-10-19。DBは使わない。
"""
import re
from datetime import datetime
from pathlib import Path

SEEDS = Path("supabase/seeds")
BASE = datetime(2026, 10, 19, 23, 59, 59)  # 基準日（この時刻以下を許容）
errors = []
warns = []
def chk(c, m):
    if not c:
        errors.append(m)

def parse_dt(s):
    # '2026-10-19 22:45:00+09'
    return datetime.strptime(s[:19], "%Y-%m-%d %H:%M:%S")

HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}

# ---- 08_groups: MUグループの id/archived/期間 ----
g_txt = (SEEDS / "08_groups.sql").read_text(encoding="utf-8")
mu_groups = {}  # id -> (name, archived, starts, ends)
for m in re.finditer(r"\((\d+), '([^']*MU[^']*)', '[^']*', '[^']*', '(\w+)', null, '([\d-]+)', '([\d-]+)', (true|false),", g_txt):
    gid = int(m.group(1)); name = m.group(2); cat = m.group(3)
    starts = m.group(4); ends = m.group(5); arch = m.group(6) == "true"
    mu_groups[gid] = (name, cat, arch, starts, ends)
# 対象は id 4-9
TARGET = {4, 5, 6, 7, 8, 9}
for gid in TARGET:
    chk(gid in mu_groups, "group %d がMUとして存在しない" % gid)
# 前期archived/後期active
EXPECT_ARCH = {4: True, 5: False, 6: True, 7: False, 8: True, 9: False}
for gid, exp in EXPECT_ARCH.items():
    if gid in mu_groups:
        chk(mu_groups[gid][2] == exp, "group %d archived=%s 期待=%s" % (gid, mu_groups[gid][2], exp))

# ---- 09_user_groups: 対象MUグループのメンバー/投稿者 ----
ug_txt = (SEEDS / "09_user_groups.sql").read_text(encoding="utf-8")
members = {g: set() for g in TARGET}
posters = {g: set() for g in TARGET}
for m in re.finditer(r"'00000000-0000-0000-0000-0000000000(\d+)'::uuid,\s*(\d+),\s*(true|false)\)", ug_txt):
    u = int(m.group(1)); g = int(m.group(2)); cp = m.group(3) == "true"
    if g in TARGET:
        members[g].add(u)
        if cp:
            posters[g].add(u)
EXPECT_MEMBERS = {
    4: set(range(1, 21)), 5: set(range(1, 21)),
    6: set(range(21, 41)), 7: set(range(21, 41)),
    8: set(range(41, 61)), 9: set(range(41, 61)),
}
for g in TARGET:
    chk(members[g] == EXPECT_MEMBERS[g], "group %d members不一致: 余分=%s 不足=%s" %
        (g, members[g] - EXPECT_MEMBERS[g], EXPECT_MEMBERS[g] - members[g]))
    chk(posters[g] == set(), "group %d に投稿者(can_post=true)がいる: %s (MU投稿は本部のみ)" % (g, posters[g]))

def can_view(u, g):
    return u in HONBU or u in members.get(g, set())

# ---- 10_notices: MU notices ----
n_txt = (SEEDS / "10_notices.sql").read_text(encoding="utf-8")
notice_group = {}
notice_author = {}
notice_role = {}
notice_created = {}
# (id, 'title', E'body', true/false, group, 'uuid', role, 'created', 'updated')
for m in re.finditer(r"\((\d+), '[^']*', E'.*?', (?:true|false), (\d+), '00000000-0000-0000-0000-0000000000(\d+)', (\d+), '([^']+)',", n_txt, re.S):
    nid = int(m.group(1)); g = int(m.group(2)); au = int(m.group(3)); role = int(m.group(4)); created = m.group(5)
    if g not in TARGET:
        continue  # MU以外（横もく等）は本検証の対象外
    notice_group[nid] = g; notice_author[nid] = au; notice_role[nid] = role; notice_created[nid] = parse_dt(created)
chk(len(notice_group) == 18, "MU notice件数が18でない: %d" % len(notice_group))
for nid, g in notice_group.items():
    chk(g in TARGET, "notice %d の group %d がMU対象外" % (nid, g))
    chk(notice_role[nid] == 2, "notice %d role_id=%d (本部=2のはず)" % (nid, notice_role[nid]))
    chk(notice_author[nid] in HONBU, "notice %d author %d が本部でない" % (nid, notice_author[nid]))
    # 本部はPOSSE整合: group4/5->author1, 6/7->21, 8/9->41
    exp_au = {4:1,5:1,6:21,7:21,8:41,9:41}[g]
    chk(notice_author[nid] == exp_au, "notice %d author %d が group %d の担当本部%d と不一致" % (nid, notice_author[nid], g, exp_au))

# POSSEごとのZoom混在チェック: 本文のPOSSE番号とgroupの整合
nbody = dict(re.findall(r"\((\d+), '[^']*', E'(.*?)', (?:true|false),", n_txt, re.S))
for nid, body in nbody.items():
    nid = int(nid)
    if nid not in notice_group:
        continue  # MU以外は対象外
    g = notice_group[nid]
    posse = {4:1,5:1,6:2,7:2,8:3,9:3}[g]
    # 本文に他POSSEのzoom番号が出ていないか（全体zoom allは可）
    for other in (1,2,3):
        if other == posse:
            continue
        chk(("zoom/%d" % other) not in body, "notice %d (POSSE%d) に POSSE%d のZoom混在" % (nid, posse, other))

# ---- 14_tasks ----
t_txt = (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")
task_notice = {}; task_due = {}; task_req = {}
for m in re.finditer(r"\((\d+), (\d+), '[^']*', '[^']*', '([^']+)', '[^']*', (true|false)\)", t_txt):
    tid = int(m.group(1)); nid = int(m.group(2)); due = m.group(3); req = m.group(4) == "true"
    if nid not in notice_group:
        continue  # MU以外のタスク（横もく等）は対象外
    task_notice[tid] = nid; task_due[tid] = parse_dt(due); task_req[tid] = req
chk(len(task_notice) == 12, "MU task件数が12でない: %d" % len(task_notice))
for tid, nid in task_notice.items():
    chk(nid in notice_group, "task %d の notice %d が存在しない" % (tid, nid))
    chk(task_due[tid] > notice_created[nid], "task %d 期限がnotice投稿より前" % tid)

# ---- 12_notice_comments ----
c_txt = (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")
comments = []
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', E'.*?', '([^']+)',", c_txt, re.S):
    nid = int(m.group(1)); au = int(m.group(2)); created = parse_dt(m.group(3))
    comments.append((nid, au, created))
for nid, au, created in comments:
    if nid not in notice_group:
        continue  # MU以外のコメントは対象外
    g = notice_group.get(nid)
    chk(can_view(au, g), "comment on notice %d: author %d が閲覧不可(group %d)" % (nid, au, g))
    chk(created <= BASE, "comment on notice %d: 日時 %s が基準日超" % (nid, created))
    chk(created >= notice_created[nid], "comment on notice %d: 日時が投稿前 %s" % (nid, created))

# ---- 13_notice_reads ----
r_txt = (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")
reads = set()
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", r_txt):
    nid = int(m.group(1)); u = int(m.group(2)); at = parse_dt(m.group(3))
    if nid not in notice_group:
        continue  # MU以外の既読は対象外
    g = notice_group.get(nid)
    chk(can_view(u, g), "read notice %d: user %d 閲覧不可(group %d)" % (nid, u, g))
    chk(at <= BASE, "read notice %d user %d: %s が基準日超" % (nid, u, at))
    chk(at >= notice_created[nid], "read notice %d user %d: 既読が投稿前 %s" % (nid, u, at))
    chk((nid, u) not in reads, "read 重複 notice %d user %d" % (nid, u))
    reads.add((nid, u))

# ---- 15_task_submissions ----
s_txt = (SEEDS / "15_task_submissions.sql").read_text(encoding="utf-8")
subs = set()
for m in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", s_txt):
    tid = int(m.group(1)); u = int(m.group(2)); at = parse_dt(m.group(3))
    if tid not in task_notice:
        continue  # MU以外の提出は対象外
    nid = task_notice.get(tid); g = notice_group.get(nid)
    chk(can_view(u, g), "submission task %d: user %d 閲覧不可(group %d)" % (tid, u, g))
    chk(at <= BASE, "submission task %d user %d: %s が基準日超" % (tid, u, at))
    chk(at >= notice_created[nid], "submission task %d user %d: 提出が公開前 %s" % (tid, u, at))
    chk((tid, u) not in subs, "submission 重複 task %d user %d" % (tid, u))
    subs.add((tid, u))
    # 提出者は同noticeを既読しているのが自然（警告のみ）
    if (nid, u) not in reads:
        warns.append("submission task %d user %d: 同notice %d の既読がない" % (tid, u, nid))

# ---- 代表7状態(POSSE①)の確認 ----
def has_read(nid, u): return (nid, u) in reads
def has_sub(tid, u): return (tid, u) in subs
# notice: ①z1=1,z3=3,k1=4,k2=5,k3=6 / task: z3=2,z1=1,k2=3,k3=4
chk(has_read(3,4) and has_sub(2,4), "状態4(user4 必須提出済)不成立")
chk(has_read(3,5) and not has_sub(2,5), "状態3(user5 必須期限超過未提出)不成立")
chk(has_read(1,6) and not has_sub(1,6), "状態5(user6 任意未提出)不成立")
chk(has_read(6,7) and has_sub(4,7), "状態7(user7 期限前提出済)不成立")
chk(has_read(6,8) and not has_sub(4,8), "状態6(user8 期限前未提出)不成立")
chk(has_read(4,9), "状態2(user9 既読のみ)不成立")
chk(not any(u == 10 for (_n, u) in reads), "状態1(user10 未読)不成立: 既読行が存在")
# 期限の妥当性(基準日基準): z3 due<基準日(超過), k3 due>基準日(期限前)
chk(task_due[2] < BASE, "task2(z3) が基準日前期限でない")
chk(task_due[4] > BASE, "task4(k3) が期限前(未来)でない")

print("MU seeds チェック結果")
mu_comments = [(nid, au, t) for (nid, au, t) in comments if nid in notice_group]
print("  notices=%d tasks=%d comments=%d reads=%d subs=%d" %
      (len(notice_group), len(task_notice), len(mu_comments), len(reads), len(subs)))
# per-group counts
from collections import Counter
nc = Counter(notice_group[n] for n in notice_group)
cc = Counter(notice_group[nid] for nid, _a, _t in mu_comments)
print("  per-group notices:", dict(sorted(nc.items())))
print("  per-group comments:", dict(sorted(cc.items())))
if warns:
    print("WARN %d:" % len(warns))
    for w in warns: print("  -", w)
if errors:
    print("NG %d:" % len(errors))
    for e in errors: print("  -", e)
    import sys; sys.exit(1)
print("OK: 全チェック合格")
