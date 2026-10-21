#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
POSSEフェス seed（notices/tasks/comments/reads/submissions + user_groups, group22）の静的検証。
08/09/10/12/13/14/15 を直接パースし、POSSEフェス行のみ対象に
FK・重複・権限・日時・件数・応募対象・代表8状態を検査。
他グループ(MU1-18/横もく19-24/HarborS25-28, task1-16)が無傷かも確認。基準日 2026-10-19。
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

HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}
NECCHU_6_7 = set(range(1, 61))  # 6期生・7期生(熱中生)
G = 22

# ---- 08_groups ----
g_txt = (SEEDS / "08_groups.sql").read_text(encoding="utf-8")
m = re.search(r"\(22, '(POSSEフェス[^']*)', '[^']*', '[^']*', '(\w+)', null, '([\d-]+)', '([\d-]+)', (true|false),", g_txt)
chk(m is not None, "group22 POSSEフェスが見つからない")
if m:
    chk(m.group(2) == "temporary_headquarters_group", "POSSEフェス category不一致: %s" % m.group(2))
    chk(m.group(3) == "2026-09-24" and m.group(4) == "2026-10-24", "掲載期間不一致: %s〜%s" % (m.group(3), m.group(4)))
    chk(m.group(5) == "false", "POSSEフェスが archived になっている")

# ---- 09_user_groups: 全員(1-80), 投稿者なし ----
ug = (SEEDS / "09_user_groups.sql").read_text(encoding="utf-8")
members, posters = set(), set()
for mm in re.finditer(r"'00000000-0000-0000-0000-0000000000(\d+)'::uuid,\s*(\d+),\s*(true|false)\)", ug):
    u = int(mm.group(1)); gg = int(mm.group(2)); cp = mm.group(3) == "true"
    if gg == G:
        members.add(u)
        if cp: posters.add(u)
chk(members == set(range(1, 81)), "POSSEフェス members が全員でない: 不足=%s 余分=%s" %
    (set(range(1, 81)) - members, members - set(range(1, 81))))
chk(posters == set(), "POSSEフェスに投稿者がいる: %s" % posters)
def can_view(u): return u in HONBU or u in members

# ---- 10_notices ----
n_txt = (SEEDS / "10_notices.sql").read_text(encoding="utf-8")
ng, na, nr, nc = {}, {}, {}, {}
for mm in re.finditer(r"\((\d+), '([^']*)', E'.*?', (?:true|false), (\d+), '00000000-0000-0000-0000-0000000000(\d+)', (\d+), '([^']+)',", n_txt, re.S):
    nid = int(mm.group(1)); title = mm.group(2); g = int(mm.group(3)); au = int(mm.group(4)); role = int(mm.group(5)); created = mm.group(6)
    if g != G: continue
    ng[nid] = title; na[nid] = au; nr[nid] = role; nc[nid] = pdt(created)
chk(len(ng) == 6, "POSSEフェス notice件数が6でない: %d" % len(ng))
for nid in ng:
    chk(nr[nid] == 2, "notice %d role!=2" % nid)
    chk(na[nid] in HONBU, "notice %d author %d が本部でない" % (nid, na[nid]))

# ---- 14_tasks ----
t_txt = (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")
tn, tdue, treq, tform = {}, {}, {}, {}
for mm in re.finditer(r"\((\d+), (\d+), '[^']*', '[^']*', '([^']+)', '([^']*)', (true|false)\)", t_txt):
    tid = int(mm.group(1)); nid = int(mm.group(2)); due = mm.group(3); form = mm.group(4); req = mm.group(5) == "true"
    if nid not in ng: continue
    tn[tid] = nid; tdue[tid] = pdt(due); treq[tid] = req; tform[tid] = form
chk(len(tn) == 5, "POSSEフェス task件数が5でない: %d" % len(tn))
for tid, nid in tn.items():
    chk(tdue[tid] > nc[nid], "task %d 期限がnotice投稿前" % tid)
    chk(tdue[tid] < BASE, "task %d が基準日時点で未終了(期限%s)" % (tid, tdue[tid]))
    # 本文期限とタスク期限の一致(日付レベル)
# 必須3(出欠/アンケート/テーマ) 任意2(応募/自由動画)
chk(sum(1 for t in tn if treq[t]) == 3, "必須タスクが3でない")
chk(sum(1 for t in tn if not treq[t]) == 2, "任意タスクが2でない")

# ---- 12_comments ----
c_txt = (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")
comments = []
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', E'.*?', '([^']+)',", c_txt, re.S):
    nid = int(mm.group(1)); au = int(mm.group(2)); created = pdt(mm.group(3))
    if nid not in ng: continue
    comments.append((nid, au, created))
chk(8 <= len(comments) <= 12, "POSSEフェス comment件数が8〜12でない: %d" % len(comments))
for nid, au, created in comments:
    chk(can_view(au), "comment notice %d: author %d 閲覧不可" % (nid, au))
    chk(created <= BASE, "comment notice %d: %s 基準日超" % (nid, created))
    chk(created >= nc[nid], "comment notice %d: 投稿前 %s" % (nid, created))

# ---- 13_reads ----
r_txt = (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")
reads = set()
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", r_txt):
    nid = int(mm.group(1)); u = int(mm.group(2)); at = pdt(mm.group(3))
    if nid not in ng: continue
    chk(can_view(u), "read notice %d: user %d 閲覧不可" % (nid, u))
    chk(at <= BASE, "read notice %d user %d: %s 基準日超" % (nid, u, at))
    chk(at >= nc[nid], "read notice %d user %d: 投稿前 %s" % (nid, u, at))
    chk((nid, u) not in reads, "read 重複 %d %d" % (nid, u))
    reads.add((nid, u))

# ---- 15_submissions ----
s_txt = (SEEDS / "15_task_submissions.sql").read_text(encoding="utf-8")
subs = set()
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", s_txt):
    tid = int(mm.group(1)); u = int(mm.group(2)); at = pdt(mm.group(3))
    if tid not in tn: continue
    nid = tn[tid]
    chk(can_view(u), "sub task %d: user %d 閲覧不可" % (tid, u))
    chk(at <= BASE, "sub task %d user %d: %s 基準日超" % (tid, u, at))
    chk(at >= nc[nid], "sub task %d user %d: 公開前 %s" % (tid, u, at))
    chk((tid, u) not in subs, "sub 重複 %d %d" % (tid, u))
    subs.add((tid, u))
    if (nid, u) not in reads:
        warns.append("sub task %d user %d: notice %d 既読なし" % (tid, u, nid))

# ---- slot/label 特定 ----
slot_created = {"2026-09-24 12:00:00":"n1","2026-09-25 12:00:00":"n2","2026-10-05 21:00:00":"n3",
                "2026-10-13 12:00:00":"n4","2026-10-19 19:30:00":"n5","2026-10-19 21:00:00":"n6"}
nid_slot = {}
for nid in ng:
    k = nc[nid].strftime("%Y-%m-%d %H:%M:%S")
    chk(k in slot_created, "notice %d 投稿日時 %s が仕様外" % (nid, k))
    if k in slot_created: nid_slot[slot_created[k]] = nid
# task label by (notice, form, required)
def find_task(slot, form_sub, required):
    for tid, nid in tn.items():
        if nid == nid_slot[slot] and form_sub in tform[tid] and treq[tid] == required:
            return tid
    return None
t_shukketsu = find_task("n1", "attendance", True)
t_apply     = find_task("n2", "movie-staff", False)
t_survey    = find_task("n3", "opening-survey", True)
# theme(必須) と free(任意) は同じ closing-movie フォーム、required で区別
t_theme = next((tid for tid, nid in tn.items() if nid == nid_slot["n3"] and "closing-movie" in tform[tid] and treq[tid]), None)
t_free  = next((tid for tid, nid in tn.items() if nid == nid_slot["n3"] and "closing-movie" in tform[tid] and not treq[tid]), None)
for nm, v in [("出欠", t_shukketsu), ("応募", t_apply), ("アンケート", t_survey), ("テーマ動画", t_theme), ("自由動画", t_free)]:
    chk(v is not None, "タスク特定失敗: %s" % nm)

def hr(slot, u): return (nid_slot[slot], u) in reads
def hs(tid, u): return (tid, u) in subs

# ---- 応募対象外に応募提出が付いていない（t_apply は 6-7期生=1-60 のみ）----
for (tid, u) in subs:
    if tid == t_apply:
        chk(u in NECCHU_6_7, "動画応募 user %d が6-7期生(1-60)でない" % u)

# ---- 代表8状態 ----
chk(not hr("n6", 9), "状態(当日案内n6未読 user9)不成立")
chk(hr("n6", 10), "状態(当日案内n6既読 user10)不成立")
chk(hr("n1", 11) and hs(t_shukketsu, 11), "状態(出欠提出済 user11)不成立")
chk(hr("n1", 13) and not hs(t_shukketsu, 13), "状態(出欠期限超過未提出 user13)不成立")
chk(hr("n3", 14) and hs(t_survey, 14), "状態(必須アンケート提出済 user14)不成立")
chk(hr("n3", 15) and not hs(t_theme, 15), "状態(必須動画期限超過未提出 user15)不成立")
chk(hr("n3", 16) and not hs(t_free, 16), "状態(任意自由動画未提出 user16)不成立")
chk(hr("n2", 12) and hs(t_apply, 12), "状態(制作応募 応募希望者提出済 user12)不成立")
# 全タスク期限終了済み(基準日時点)
chk(tdue[t_shukketsu] < BASE and tdue[t_survey] < BASE and tdue[t_theme] < BASE
    and tdue[t_free] < BASE and tdue[t_apply] < BASE, "期限前タスクが存在する")
# 提出済みコメント(n4 user6 テーマ動画提出)と提出一致
chk(hs(t_theme, 6), "n4で提出報告した user6 のテーマ動画提出がない")

# ---- n6コメントは10-19 21:00以降 ----
for nid, au, created in comments:
    if nid == nid_slot["n6"]:
        chk(created >= datetime(2026, 10, 19, 21, 0, 0), "n6コメントが21:00より前: %s" % created)

# ---- 他グループ無傷: notice1-28 / task1-16 存在 ----
all_n = set(int(x) for x in re.findall(r"\n    \((\d+), '", n_txt))
for i in range(1, 29):
    chk(i in all_n, "他グループ notice %d が消えている" % i)
all_t = set(int(x) for x in re.findall(r"\n    \((\d+), \d+, '", t_txt))
for i in range(1, 17):
    chk(i in all_t, "他グループ task %d が消えている" % i)

print("POSSEフェス seeds チェック結果")
from collections import Counter
print("  notices=%d tasks=%d comments=%d reads=%d subs=%d" % (len(ng), len(tn), len(comments), len(reads), len(subs)))
print("  per-notice comments:", dict(sorted(Counter(nid for nid,_a,_c in comments).items())))
print("  必須=%d 任意=%d / 応募提出=%s(6-7期生)" % (sum(1 for t in tn if treq[t]), sum(1 for t in tn if not treq[t]),
      sorted(u for (tid,u) in subs if tid==t_apply)))
print("  他グループ notice1-28/task1-16 存在: OK")
if warns:
    print("WARN:", warns)
if errors:
    print("NG %d:" % len(errors))
    for e in errors: print("  -", e)
    import sys; sys.exit(1)
print("OK: 全チェック合格")
