import type { CreateNoticeInput } from "@/types/notice";

export type GroupListItem = {
  id: number;
  name: string;
};

export type GroupDetailMember = {
  userId: string;
  name: string;
  className: string;
  periodLabel: string;
  canPost: boolean;
};

export type GroupDetail = {
  id: number;
  name: string;
  description: string;
  typeLabel: string;
  imagePath: string | null;
  startsOn: string;
  endsOn: string;
  groupMembers: GroupDetailMember[];
};

export type GroupMemberInput = {
  userId: string;
  canPost: boolean;
};

export type CreateGroupInput = {
  name: string;
  hashtag: string;
  description: string;
  members: GroupMemberInput[];
  notice: Omit<CreateNoticeInput, "groupId"> | null;
};

export type GroupCardItem = {
  id: number;
  name: string;
  description: string;
  memberCount: number;
  canPost: boolean;
  folderId: number | null;
};

export type FolderItem = {
  id: number;
  name: string;
  parentId: number | null;
};

// グループ一覧の表示モード（POSSE 生として / 本部生として）。
export type GroupMode = "posse" | "hq";

// グループ一覧のタブ（通常グループ / アーカイブ）。
export type GroupTab = "groups" | "archive";

// グループの種別（定例グループ系 / 臨時イベント系）。
export type GroupType = "regular" | "event";

// カードの配色キー（GROUP_STYLE のキー）。
export type GroupStyleKey =
  | "mu"
  | "yokomoku"
  | "hbs"
  | "sabari"
  | "posse"
  | "tmpHq"
  | "tmpSabari"
  | "archive";

// グループカードの配色（fg = 文字色 / tint = サムネイルの背景色）。
export const GROUP_STYLE: Record<GroupStyleKey, { fg: string; tint: string }> =
  {
    // 定例グループ：MU / 横もく / HBS / サバリ系 / POSSE … 5 色
    mu: { fg: "#0F5FA8", tint: "#BFE7FA" }, // 水色
    yokomoku: { fg: "#1F7A56", tint: "#CDEFDD" }, // 緑
    hbs: { fg: "#5B6B7C", tint: "#DEE4EB" }, // 灰色
    sabari: { fg: "#5F45B8", tint: "#DDD3FA" }, // 紫
    posse: { fg: "#A8452A", tint: "#F4B7A5" }, // オレンジ
    // 臨時グループ：本部系 / サバリ系 … 2 色
    tmpHq: { fg: "#A8336A", tint: "#F8CFE0" }, // ピンク
    tmpSabari: { fg: "#8A6500", tint: "#FFE6A8" }, // 黄色
    // アーカイブ（閲覧のみ）は淡いグレー
    archive: { fg: "#5B6B7C", tint: "#E4ECF3" },
  };

// グループカード 1 件の表示用データ。
export type GroupNode = {
  kind: "group";
  id: string;
  style: GroupStyleKey;
  tag: string;
  name: string;
  desc: string;
  members: number;
  from?: string; // "YYYY/MM/DD"
  to?: string; // "YYYY/MM/DD"
  href: string;
  type: GroupType;
  unread?: boolean;
  viewOnly?: boolean;
  img?: string;
};

export type TreeNode = GroupNode | FolderNode | SectionNode;

// 見出し付きのグループのまとまり。
export type SectionNode = {
  kind: "section";
  id: string;
  name: string;
  desc: string;
  children: TreeNode[];
};

// フォルダ。開くと children へ潜る。
export type FolderNode = {
  kind: "folder";
  id: string;
  name: string;
  desc: string;
  children: TreeNode[];
  top?: boolean;
  termChips?: boolean;
};
