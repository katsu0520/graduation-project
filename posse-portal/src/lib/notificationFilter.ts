// お知らせ一覧の絞り込み・日時表示・タグ色のユーティリティ（issue3 テーブル表示で使用）。
// 元HTML の matches() / formatSent() / tag-* クラスに対応する。
//
// データは project の Notice（lib/dummy/noticeData.ts）を使う。
// Notice には favorite が無いため、お気に入り絞り込み（favoriteOnly）は
// 「お気に入りID集合」を外から受け取って判定する（お気に入りの保持・操作は issue4）。

import type { NoticeTableItem } from "@/types/notice";
import type { NoticeFilterCriteria } from "@/types/noticeFilter";

// "YYYY-MM-DD"（ローカル日付キー）。発信日レンジ比較に使う。
function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// お知らせ1件が検索条件に合致するか（元HTML matches 相当）。
// favoriteIds: お気に入り登録済みのお知らせ ID 集合（favoriteOnly 判定用）。
export function matchesNoticeFilter(
  notice: NoticeTableItem,
  criteria: NoticeFilterCriteria,
  favoriteIds: ReadonlySet<number>,
): boolean {
  // グループ指定（空なら全対象）
  if (
    criteria.groupIds.length > 0 &&
    !criteria.groupIds.includes(notice.groupId)
  ) {
    return false;
  }
  // お気に入りのみ
  if (criteria.favoriteOnly && !favoriteIds.has(notice.id)) {
    return false;
  }
  // 未読のみ
  if (criteria.unreadOnly && notice.isRead) {
    return false;
  }
  // 発信日レンジ（publishedAt のローカル日付で比較）
  const key = toDateKey(new Date(notice.publishedAt));
  if (criteria.from && key < criteria.from) {
    return false;
  }
  if (criteria.to && key > criteria.to) {
    return false;
  }
  // フリーワード（題名・本文・発信者名・グループ名を対象に AND 検索）
  const keyword = criteria.keyword.trim().toLowerCase();
  if (keyword.length > 0) {
    const terms = keyword.split(/\s+/).filter(Boolean);
    const haystack =
      `${notice.title} ${notice.body} ${notice.authorName} ${notice.groupName}`.toLowerCase();
    if (!terms.every((term) => haystack.includes(term))) {
      return false;
    }
  }
  return true;
}

// 受信日時の一覧表示（元HTML formatSent: 今日HH:MM / 昨日HH:MM / MM/DD HH:MM）。
// now は差し替え可能（既定は現在時刻）。
export function formatNoticeSent(
  publishedAt: string,
  now: Date = new Date(),
): string {
  const date = new Date(publishedAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  const dayStart = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((dayStart(now) - dayStart(date)) / 86400000);
  const hm = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (diffDays === 0) return `今日${hm}`;
  if (diffDays === 1) return `昨日${hm}`;
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${hm}`;
}

// タグ（グループ名）の配色クラス（元HTML tag-blue/green/purple/amber/gray）。
// groups テーブルに色が無いため、グループ ID から決定的に 5 色のいずれかへ割り当てる。
const TAG_PALETTES = [
  "bg-[#EAF6FF] text-[#0f5fa8]", // tag-blue
  "bg-[#EAF8F1] text-[#1f7a56]", // tag-green
  "bg-[#F1EDFF] text-[#5f45b8]", // tag-purple
  "bg-[#FFF7E5] text-[#8a6500]", // tag-amber
  "bg-[#F1F4F7] text-[#5b6b7c]", // tag-gray
] as const;

export function noticeTagClass(groupId: number): string {
  return TAG_PALETTES[groupId % TAG_PALETTES.length];
}

// ページネーションの表示要素を生成する（元HTML pageItems）。
// 総ページが 7 以下なら全ページ番号、超える場合は現在ページ周辺＋先頭/末尾を出し、
// 間を省略記号 "…" で表す。戻り値は number（ページ番号）または "…"（省略）の配列。
export function buildPageItems(
  current: number,
  totalPages: number,
): (number | "…")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);
  if (start > 2) items.push("…");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < totalPages - 1) items.push("…");
  items.push(totalPages);
  return items;
}
