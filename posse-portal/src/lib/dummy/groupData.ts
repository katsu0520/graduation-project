// lib/dummy/groupData.ts
// Supabase の groups / user_groups / profiles シード（supabase/seeds）をそのまま写したダミーデータ。
// バックエンド接続前の暫定。接続時は groupRepository をリポジトリ実装に差し替える。

import type { Group, UserGroup } from "@/types/group";

// 現在ログイン中のユーザー（モデル）。
// 6期生で最も権限のある 鈴木 悠真（04_profiles.sql / user_id ...004）。
export const currentUserId = "00000000-0000-0000-0000-000000000004";

// public.groups（08_groups.sql）
export const groups: Group[] = [
  { id: 1, name: "POSSE全体へのお知らせ", folderId: 1, archived: false },
  { id: 2, name: "熱中タームへのお知らせ", folderId: 8, archived: false },
  { id: 3, name: "横もく", folderId: 8, archived: false },
  { id: 4, name: "POSSE①", folderId: 8, archived: false },
  { id: 5, name: "POSSE②へのお知らせ", folderId: 8, archived: false },
  { id: 6, name: "POSSE③へのお知らせ", folderId: 8, archived: false },
  { id: 7, name: "MU①2026", folderId: 12, archived: false },
  { id: 8, name: "MU②", folderId: 12, archived: false },
  { id: 9, name: "MU③", folderId: 12, archived: false },
  { id: 10, name: "プロダクトビジネスカリキュラム", folderId: 9, archived: false },
  { id: 11, name: "卒制", folderId: 9, archived: false },
  { id: 12, name: "新人ハッカソン2025", folderId: 10, archived: true },
  { id: 13, name: "夏ハッカソン2025", folderId: 10, archived: true },
  { id: 14, name: "秋ハッカソン2025", folderId: 10, archived: true },
  { id: 15, name: "チーム開発", folderId: 10, archived: true },
  { id: 16, name: "夏ハ2026全体", folderId: 11, archived: false },
  { id: 17, name: "夏ハ2026①", folderId: 11, archived: false },
  { id: 18, name: "サバリからのお知らせ①", folderId: 5, archived: false },
  { id: 19, name: "夏のDX", folderId: 5, archived: false },
  { id: 20, name: "かだサポ", folderId: 5, archived: false },
  { id: 21, name: "サバリからのお知らせ②", folderId: 6, archived: false },
  { id: 22, name: "夏のDX", folderId: 6, archived: false },
  { id: 23, name: "かだサポ", folderId: 6, archived: false },
  { id: 24, name: "サバリからのお知らせ③", folderId: 7, archived: false },
  { id: 25, name: "夏のDX", folderId: 7, archived: false },
  { id: 26, name: "かだサポ", folderId: 7, archived: false },
];

// public.user_groups（09_user_groups.sql）のうち、現在ユーザー（...004 鈴木 悠真）の所属のみ。
export const userGroups: UserGroup[] = [
  { userId: currentUserId, groupId: 1, canPost: false },
  { userId: currentUserId, groupId: 2, canPost: true },
  { userId: currentUserId, groupId: 3, canPost: true },
  { userId: currentUserId, groupId: 4, canPost: false },
  { userId: currentUserId, groupId: 7, canPost: false },
  { userId: currentUserId, groupId: 16, canPost: true },
  { userId: currentUserId, groupId: 17, canPost: true },
];

// グループ丸アイコンの色（groups テーブルに色カラムが無いため、ここで ID ごとに割り当てる）。
// 後から { 1: "#BFE7FA", 2: "#DFF3FF", ... } のように色を追記していく。
// 未指定の ID は GROUP_ICON_DEFAULT_COLOR が使われる。
export const groupColorMap: Record<number, string> = {
  // 例) 1: "#BFE7FA",
};

// 色マップに未登録のグループに使うデフォルト色（デザインの装飾用水色 --sky-blue）。
export const GROUP_ICON_DEFAULT_COLOR = "#BFE7FA";

