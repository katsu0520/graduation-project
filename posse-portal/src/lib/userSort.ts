// ユーザー一覧の並べ替えとページ送りの計算（元HTML SORTERS / pageList）。
import { PHASE_OPTIONS, POSSE_OPTIONS } from "@/lib/userFilter";
import type { ManagedUser } from "@/types/userManagement";

export type UserSortKey = "kana" | "phase" | "posse";

export const SORT_OPTIONS: { value: UserSortKey; label: string }[] = [
  { value: "kana", label: "50音順" },
  { value: "phase", label: "フェーズ順" },
  { value: "posse", label: "所属POSSE順" },
];

// 1 ページあたりの表示人数。
export const USER_PAGE_SIZE = 20;

// 並び順の定義に無い値（null 含む）は末尾へ送る。
const rank = (order: string[], value: string | null): number => {
  const i = value === null ? -1 : order.indexOf(value);
  return i < 0 ? 99 : i;
};

const byKana = (a: ManagedUser, b: ManagedUser) =>
  a.kana.localeCompare(b.kana, "ja");

const byPhase = (a: ManagedUser, b: ManagedUser) =>
  rank(PHASE_OPTIONS, a.phase) - rank(PHASE_OPTIONS, b.phase);

const SORTERS: Record<UserSortKey, (a: ManagedUser, b: ManagedUser) => number> =
  {
    kana: byKana,
    phase: (a, b) => byPhase(a, b) || byKana(a, b),
    posse: (a, b) =>
      rank(POSSE_OPTIONS, a.posse) - rank(POSSE_OPTIONS, b.posse) ||
      byPhase(a, b) ||
      byKana(a, b),
  };

// 元配列は変更しない。
export function sortUsers(
  users: ManagedUser[],
  key: UserSortKey,
): ManagedUser[] {
  return [...users].sort(SORTERS[key]);
}

// ページ番号の並び。7 ページ以下は全表示、それ以上は現在ページ付近と両端のみで間を "…" にする。
export function buildUserPageItems(
  current: number,
  total: number,
): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (current >= total - 2)
    [total - 3, total - 2, total - 1].forEach((n) => set.add(n));
  const nums = [...set]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) items.push("…");
    items.push(n);
  });
  return items;
}
