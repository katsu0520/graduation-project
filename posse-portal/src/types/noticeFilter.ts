// お知らせ一覧の検索条件（issue2 検索条件UI → issue3/4 の絞り込みで共用）。
// 元HTML の applied = { groups, terms, from, to, favOnly, unreadOnly } に対応する。
//
// UI 入力値から確定（「検索する」押下）した状態をこの型で表す。
// 日付は <input type="date"> の値（"YYYY-MM-DD" 文字列）をそのまま持つ。

export type NoticeFilterCriteria = {
  // 選択されたグループ ID の集合（空なら全グループ対象）。
  groupIds: number[];
  // フリーワード（スペース区切りで分割済みの語の配列。小文字化は検索側で行う）。
  keyword: string;
  // 発信日の開始／終了（"YYYY-MM-DD"。空文字なら未指定）。
  from: string;
  to: string;
  // 未読のみ。
  unreadOnly: boolean;
  // お気に入りのみ。
  favoriteOnly: boolean;
};

// 条件なしの初期値（「すべてのお知らせ」表示に相当）。
export const EMPTY_NOTICE_FILTER: NoticeFilterCriteria = {
  groupIds: [],
  keyword: "",
  from: "",
  to: "",
  unreadOnly: false,
  favoriteOnly: false,
};

// 適用中の検索条件のうち「有効な条件」の数を数える（元HTML activeConditionCount）。
// グループ指定 / キーワード / 期間 / お気に入り / 未読 をそれぞれ 1 条件として数える。
export function countActiveConditions(criteria: NoticeFilterCriteria): number {
  return (
    (criteria.groupIds.length > 0 ? 1 : 0) +
    (criteria.keyword.trim().length > 0 ? 1 : 0) +
    (criteria.from || criteria.to ? 1 : 0) +
    (criteria.favoriteOnly ? 1 : 0) +
    (criteria.unreadOnly ? 1 : 0)
  );
}
