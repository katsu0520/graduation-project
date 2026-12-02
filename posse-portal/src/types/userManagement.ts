// ユーザー管理画面で使う型。

// 付与できるロール。空配列は「メンバー」扱い（本部とサバリは併用可）。
export type UserRole = "hq" | "sabari";

export type ManagedUser = {
  id: string;
  // 表示名（例: 佐藤大介）。
  name: string;
  // 読み仮名（ひらがな。50音順ソート・検索に使う）。
  kana: string;
  // 所属POSSE（①②③…）。本部など所属が無い場合は null。
  posse: string | null;
  // 期生（例: 4.0期生）。所属が無い場合は null。
  term: string | null;
  // 現在のフェーズ（例: phase3 / 結束5,6）。無い場合は null。
  phase: string | null;
  roles: UserRole[];
  email: string;
};

// 詳細条件で選べるロール。member はロール未付与（メンバー）。
export type UserRoleFilter = UserRole | "member";

// 絞り込み条件。空配列は「指定なし」（全件対象）。同じ項目内は OR、項目どうしは AND。
export type UserFilterCriteria = {
  keyword: string;
  posses: string[];
  phases: string[];
  roles: UserRoleFilter[];
};

export const EMPTY_USER_FILTER: UserFilterCriteria = {
  keyword: "",
  posses: [],
  phases: [],
  roles: [],
};
