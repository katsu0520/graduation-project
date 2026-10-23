import type { Database } from "@/types/database";
import type { CreateNoticeInput } from "@/types/notice";

export type GroupCategory = Database["public"]["Enums"]["group_category"];

export type GroupListItem = {
  id: number;
  name: string;
  hashtag: string;
  category: GroupCategory;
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
  hashtag: string;
  archived: boolean;
  category: GroupCategory;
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
  hashtag: string;
  category: GroupCategory;
  description: string;
  startsOn: string;
  endsOn: string;
  memberCount: number;
  canPost: boolean;
  folderId: number | null;
  imagePath: string | null;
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

// グループカード 1 件の表示用データ。
export type GroupNode = {
  kind: "group";
  id: string;
  category: GroupCategory;
  archived?: boolean;
  tag: string;
  name: string;
  desc: string;
  members: number;
  from: string;
  to: string;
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
