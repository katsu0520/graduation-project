#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
HarborS seed（notices/comments/reads + user_groups, group21）の静的検証。
08/09/10/12/13/14 を直接パースし、HarborS行のみ対象にFK・重複・権限・日時・件数・代表状態を検査。
MU(1-18)・横もく(19-24)が無傷かも確認。基準日 2026-10-19。DBは使わない。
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
def pdt(s):
    return datetime.strptime(s[:19], "%Y-%m-%d %H:%M:%S")

HONBU = {1, 21, 41, 61, 62, 66, 67, 68, 71, 72, 73, 74, 75}
G = 21

# ---- 08_groups: HarborS ----
g_txt = (SEEDS / "08_groups.sql").read_text(encoding="utf-8")
m = re.search(r"\(21, '(HarborS[^']*)', '[^']*', '[^']*', '(\w+)', null, '([\d-]+)', '([\d-]+)', (true|false),", g_txt)
chk(m is not None, "group21 HarborS が見つからない")
if m:
    chk(m.group(2) == "harbors", "HarborS category が harbors でない: %s" % m.group(2))
    chk(m.group(3) == "2026-05-03" and m.group(4) == "2027-05-02", "HarborS 掲載期間不一致: %s〜%s" % (m.group(3), m.group(4)))
    chk(m.group(5) == "false", "HarborS が archived になっている")

# ---- 09_user_groups: 全員(1-80), 投稿者なし ----
ug = (SEEDS / "09_user_groups.sql").read_text(encoding="utf-8")
members, posters = set(), set()
for mm in re.finditer(r"'00000000-0000-0000-0000-0000000000(\d+)'::uuid,\s*(\d+),\s*(true|false)\)", ug):
    u = int(mm.group(1)); gg = int(mm.group(2)); cp = mm.group(3) == "true"
    if gg == G:
        members.add(u)
        if cp: posters.add(u)
chk(members == set(range(1, 81)), "HarborS members が全員(1-80)でない: 余分=%s 不足=%s" %
    (members - set(range(1, 81)), set(range(1, 81)) - members))
chk(posters == set(), "HarborS に投稿者(can_post=true)がいる: %s (投稿は本部のみ)" % posters)
def can_view(u):
    return u in HONBU or u in members

# ---- 10_notices: HarborS notices ----
n_txt = (SEEDS / "10_notices.sql").read_text(encoding="utf-8")
ng, na, nr, nc = {}, {}, {}, {}
for mm in re.finditer(r"\((\d+), '([^']*)', E'.*?', (?:true|false), (\d+), '00000000-0000-0000-0000-0000000000(\d+)', (\d+), '([^']+)',", n_txt, re.S):
    nid = int(mm.group(1)); title = mm.group(2); g = int(mm.group(3)); au = int(mm.group(4)); role = int(mm.group(5)); created = mm.group(6)
    if g != G:
        continue
    ng[nid] = (title, created); na[nid] = au; nr[nid] = role; nc[nid] = pdt(created)
chk(len(ng) == 4, "HarborS notice件数が4でない: %d" % len(ng))
for nid in ng:
    chk(nr[nid] == 2, "notice %d role_id=%d (本部=2)" % (nid, nr[nid]))
    chk(na[nid] in HONBU, "notice %d author %d が本部でない" % (nid, na[nid]))

# 青学生団体登録/美竹の丘が無いこと（全notice本文・タイトルを対象に）
full_n = n_txt
for ng_kw in ("美竹", "団体登録", "青学"):
    chk(ng_kw not in full_n, "禁止トピック '%s' がお知らせに含まれている" % ng_kw)

# ---- 14_tasks: HarborS notice(25-28)にタスクが無いこと ----
t_txt = (SEEDS / "14_tasks.sql").read_text(encoding="utf-8")
hb_tasks = []
for mm in re.finditer(r"\((\d+), (\d+), '", t_txt):
    tid = int(mm.group(1)); nid = int(mm.group(2))
    if nid in ng:
        hb_tasks.append((tid, nid))
chk(len(hb_tasks) == 0, "HarborSのお知らせにタスクが付いている: %s" % hb_tasks)

# ---- 12_notice_comments: HarborS ----
c_txt = (SEEDS / "12_notice_comments.sql").read_text(encoding="utf-8")
comments = []
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', E'.*?', '([^']+)',", c_txt, re.S):
    nid = int(mm.group(1)); au = int(mm.group(2)); created = pdt(mm.group(3))
    if nid not in ng:
        continue
    comments.append((nid, au, created))
chk(6 <= len(comments) <= 8, "HarborSコメントが6〜8件でない: %d" % len(comments))
for nid, au, created in comments:
    chk(can_view(au), "comment on notice %d: author %d が閲覧不可" % (nid, au))
    chk(created <= BASE, "comment on notice %d: %s が基準日超" % (nid, created))
    chk(created >= nc[nid], "comment on notice %d: 投稿前 %s" % (nid, created))

# ---- 13_notice_reads: HarborS ----
r_txt = (SEEDS / "13_notice_reads.sql").read_text(encoding="utf-8")
reads = set()
for mm in re.finditer(r"\((\d+), '00000000-0000-0000-0000-0000000000(\d+)', '([^']+)'\)", r_txt):
    nid = int(mm.group(1)); u = int(mm.group(2)); at = pdt(mm.group(3))
    if nid not in ng:
        continue
    chk(can_view(u), "read notice %d: user %d 閲覧不可" % (nid, u))
    chk(at <= BASE, "read notice %d user %d: %s 基準日超" % (nid, u, at))
    chk(at >= nc[nid], "read notice %d user %d: 投稿前 %s" % (nid, u, at))
    chk((nid, u) not in reads, "read 重複 notice %d user %d" % (nid, u))
    reads.add((nid, u))

# コメント者はそのnoticeを既読している
for nid, au, created in comments:
    if au in HONBU:
        continue  # 本部はロールで閲覧(既読行必須ではない)
    chk((nid, au) in reads, "comment author %d が notice %d を既読にしていない" % (au, nid))

# ---- slot特定（投稿日時） ----
slot_created = {"2026-09-01 12:00:00": "n1", "2026-09-07 12:00:00": "n2",
                "2026-09-18 16:30:00": "n3", "2026-10-02 12:00:00": "n4"}
nid_slot = {}
for nid in ng:
    key = nc[nid].strftime("%Y-%m-%d %H:%M:%S")
    chk(key in slot_created, "notice %d の投稿日時 %s が仕様と不一致" % (nid, key))
    if key in slot_created:
        nid_slot[slot_created[key]] = nid
for s in ("n1", "n2", "n3", "n4"):
    chk(s in nid_slot, "slot %s のnoticeがない" % s)

def hr(slot, u): return (nid_slot[slot], u) in reads

# ---- 代表4状態 ----
# user09: 未読（HarborSに既読行なし）
chk(not any(u == 9 for (_n, u) in reads), "状態(未読 user9)不成立: 既読行あり")
# user10: 既読の利用案内 (n1)
chk(hr("n1", 10), "状態(既読 user10)不成立")
# user11: 利用制限既読(n3) だが代替場所(n4)未読
chk(hr("n3", 11) and not hr("n4", 11), "状態(制限既読&代替未読 user11)不成立")
# user12: 片付け(n2)既読かつコメント済
chk(hr("n2", 12) and any(nid == nid_slot["n2"] and au == 12 for nid, au, _c in comments),
    "状態(片付け既読&コメント済 user12)不成立")

# ---- 利用制限の確認への本部回答は代替案内(10-02)以降 ----
for nid, au, created in comments:
    if nid == nid_slot["n3"] and au in HONBU:
        chk(created >= datetime(2026, 10, 2, 0, 0, 0), "n3の本部回答が10-02より前: %s" % created)

# ---- 他グループ無傷: MU(1-18)/横もく(19-24) notice存在 ----
all_nids = set(int(x) for x in re.findall(r"\n    \((\d+), '", n_txt))
for i in range(1, 25):
    chk(i in all_nids, "他グループ notice %d が消えている" % i)
all_tids = set(int(x) for x in re.findall(r"\n    \((\d+), \d+, '", t_txt))
for i in range(1, 17):
    chk(i in all_tids, "他グループ task %d が消えている" % i)

print("HarborS seeds チェック結果")
from collections import Counter
print("  notices=%d tasks(HB)=%d comments=%d reads=%d" % (len(ng), len(hb_tasks), len(comments), len(reads)))
print("  per-notice comments:", dict(sorted(Counter(nid for nid, _a, _c in comments).items())))
print("  他グループ notice1-24/task1-16 存在: OK / 禁止トピックなし")
if warns:
    print("WARN:", warns)
if errors:
    print("NG %d:" % len(errors))
    for e in errors: print("  -", e)
    import sys; sys.exit(1)
print("OK: 全チェック合格")
