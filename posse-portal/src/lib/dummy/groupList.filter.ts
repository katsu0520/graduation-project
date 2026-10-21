// lib/dummy/groupList.filter.ts
// グループ一覧の検索条件（確定値）と、グループ 1 件が条件に一致するかの判定。
// 元HTML の state.applied / matches() / conditionCount() を TypeScript へ移植したもの。
//
// 検索は「現在モード・タブのツリー配下のグループ（葉）」に対して行う。
//   フリーワード … 名前・説明・タグ・通ってきたフォルダ名のいずれかに全語が含まれる
//   ターム       … 通ってきたフォルダ id のいずれかが選択された top id を含む（本部のみ）
//   種別         … group.type（定例/イベント）が選択に含まれる（本部のみ）
//   期間         … 指定した期間とグループの期間（from〜to）が重なる

import type { GroupType } from "@/types/group";
import type { GroupLeaf } from "@/types/groupTree";

// 確定した検索条件（元HTML state.applied）。
export type AppliedFilter = {
  // フリーワード（小文字・スペース区切りで分割済み）。
  terms: string[];
  // 選択されたターム（ルート直下フォルダ）の id 集合（本部のみ使用）。
  tops: Set<string>;
  // 選択された種別集合（本部のみ使用）。
  types: Set<GroupType>;
  // 期間（"YYYY/MM/DD"。空文字なら未指定）。
  from: string;
  to: string;
};

// 条件なし（検索解除）。
export const EMPTY_APPLIED: AppliedFilter = {
  terms: [],
  tops: new Set<string>(),
  types: new Set<GroupType>(),
  from: "",
  to: "",
};

// 有効な条件の数（元HTML conditionCount）。
// フリーワード / ターム / 種別 / 期間 をそれぞれ 1 条件として数える。
export function conditionCount(applied: AppliedFilter | null): number {
  if (!applied) return 0;
  return (
    (applied.terms.length ? 1 : 0) +
    (applied.tops.size ? 1 : 0) +
    (applied.types.size ? 1 : 0) +
    (applied.from || applied.to ? 1 : 0)
  );
}

// 検索条件が 1 つでも有効か。
export function hasAnyCondition(applied: AppliedFilter | null): boolean {
  return conditionCount(applied) > 0;
}

// グループ 1 件（葉）が条件に一致するか（元HTML matches）。
export function matches(leaf: GroupLeaf, applied: AppliedFilter): boolean {
  const { node, trail, ids } = leaf;

  // ターム: 選択された top id のいずれかを、通ってきたフォルダ id が含むこと。
  if (applied.tops.size && ![...applied.tops].some((id) => ids.includes(id))) {
    return false;
  }
  // 種別: group.type が選択に含まれること。
  if (applied.types.size && !applied.types.has(node.type)) {
    return false;
  }
  // 期間: 指定期間とグループ期間が重なること（"YYYY/MM/DD" は辞書順比較で日付順になる）。
  // if (applied.from && node.to < applied.from) return false;
  // if (applied.to && node.from > applied.to) return false;
  // フリーワード: 全語が 名前/説明/タグ/フォルダ名 のいずれかに含まれること。
  if (applied.terms.length) {
    const hay = (
      node.name +
      " " +
      node.desc +
      " " +
      node.tag +
      " " +
      trail.join(" ")
    ).toLowerCase();
    if (!applied.terms.every((t) => hay.includes(t))) return false;
  }
  return true;
}
