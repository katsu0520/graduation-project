"use client";

// グループ一覧画面の全体レイアウト（元HTML の .scroll-area 配下 + <script> の state/描画）。
// 構成（元HTML）: page-hero → card-section.over-hero（上部操作 → タブ → 検索 → パンくず → 一覧）。
//
// 実装の進め方（Issue 対応）:
//   G1: 外側レイアウト（本コンポーネント + GroupListPanel）←済
//   G2: ヒーロー + 上部操作エリア（GroupListHero / GroupListToolbar）←済
//   G3: タブと表示用データ（GroupListTabs）←済
//   G4: 通常グループ一覧（GroupListContent / GroupCard）←済
//   G5: フォルダ表示と階層移動（GroupFolderCard / GroupBreadcrumb）←いまここ
//   G6: 検索パネルと基本入力欄（GroupFilterPanel / GroupFilterForm）
//   G7: 本部生用の検索条件と絞り込み（groupList.filter.ts）
//   G8: 検索結果と空状態
//
// 状態（G5 時点）:
//   mode : 表示モード（posse / hq）。本部権限がある人だけ切り替えられる。
//   tab  : 現在のタブ（groups / archive）。
//   path : いま開いているフォルダの id 配列（元HTML state.path）。
//
// モード・タブを切り替えたら階層（path）はルートへ戻す（元HTML resetView 相当）。

import { useState } from "react";
import GroupListHero from "@/components/group/GroupListHero";
import GroupListToolbar from "@/components/group/GroupListToolbar";
import GroupListTabs from "@/components/group/GroupListTabs";
import GroupListPanel from "@/components/group/GroupListPanel";
import GroupBreadcrumb from "@/components/group/GroupBreadcrumb";
import GroupListContent from "@/components/group/GroupListContent";
import { findNode, buildFolderTree, countGroups } from "@/types/groupTree";
import type {
  GroupCardItem,
  FolderItem,
  GroupNode,
  GroupTab,
  GroupMode,
  GroupStyleKey,
  TreeNode,
} from "@/types/group";

type GroupListViewProps = {
  hasHonbuRole: boolean;
  myGroups: GroupCardItem[];
  myArchivedGroups: GroupCardItem[];
  allGroups: GroupCardItem[];
  allArchivedGroups: GroupCardItem[];
  folders: FolderItem[];
};

// ヒーロー説明文（元HTML HERO_DESC）。キーは `${mode}-${tab}`。
const HERO_DESC: Record<string, string> = {
  "posse-groups":
    "自分に閲覧権限があるグループです。アーカイブされていないグループが 1 つずつ表示されます。",
  "posse-archive":
    "期間を終えてアーカイブされたグループです。フォルダにまとめられ、閲覧のみできます。",
  "hq-groups":
    "本部生として、熱中ターム・結束タームのオープンなグループをすべて閲覧できます。",
  "hq-archive":
    "本部生として、熱中ターム・結束タームの過去のグループをすべて閲覧できます。",
};

// カードの配色。groups テーブルに色が無いため、グループ id から決める。
const STYLE_KEYS: GroupStyleKey[] = [
  "mu",
  "yokomoku",
  "hbs",
  "sabari",
  "posse",
  "tmpHq",
  "tmpSabari",
];

function toGroupNode(group: GroupCardItem): GroupNode {
  return {
    kind: "group",
    id: String(group.id),
    style: STYLE_KEYS[group.id % STYLE_KEYS.length],
    tag: group.name,
    name: group.name,
    desc: group.description,
    members: group.memberCount,
    href: `/group/${group.id}`,
    type: "regular",
    viewOnly: !group.canPost,
  };
}

function toArchiveGroupNode(group: GroupCardItem): GroupNode {
  return {
    ...toGroupNode(group),
    style: "archive",
    tag: "アーカイブ",
    viewOnly: true,
  };
}

function GroupListView({
  hasHonbuRole,
  myGroups,
  myArchivedGroups,
  allGroups,
  allArchivedGroups,
  folders,
}: GroupListViewProps) {
  // 表示モード（元HTML state.mode）。
  const [mode, setMode] = useState<GroupMode>("posse");
  // タブ（元HTML state.tab）。
  const [tab, setTab] = useState<GroupTab>("groups");
  // 開いているフォルダの id 配列（元HTML state.path）。
  const [path, setPath] = useState<string[]>([]);

  // 最上位（年度）フォルダは飛ばし、その直下から表示する。
  const rootFolderIds = folders
    .filter((folder) => folder.parentId === null)
    .map((folder) => folder.id);
  const toFolderTree = (
    groups: GroupCardItem[],
    toNode: (group: GroupCardItem) => GroupNode,
  ): TreeNode[] =>
    rootFolderIds.flatMap((rootId) =>
      buildFolderTree(folders, groups, toNode, rootId, true),
    );

  // 現在モードのツリー束。
  const tree =
    mode === "posse"
      ? {
          groups: myGroups.map(toGroupNode),
          archive: toFolderTree(myArchivedGroups, toArchiveGroupNode),
        }
      : {
          groups: toFolderTree(allGroups, toGroupNode),
          archive: toFolderTree(allArchivedGroups, toArchiveGroupNode),
        };
  // タブの件数（元HTML renderTabs の countGroups）。
  const groupsCount = countGroups(tree.groups);
  const archiveCount = countGroups(tree.archive);

  // モード切替（元HTML setMode）。本部権限が無ければ hq に切り替えない。
  // モードを変えたらタブは groups に戻し、階層もルートへ（元HTML resetView）。
  const handleModeChange = (next: GroupMode) => {
    if (next === "hq" && !hasHonbuRole) return;
    setMode(next);
    setTab("groups");
    setPath([]);
  };

  // タブ切替（元HTML setTab）。階層もルートへ戻す。
  const handleTabChange = (next: GroupTab) => {
    setTab(next);
    setPath([]);
    // 検索状態のリセットは G6/G7 で接続する。
  };

  // フォルダを開く（元HTML openFolder）。id を path に積み、先頭へスクロール。
  const handleOpenFolder = (id: string) => {
    setPath((prev) => [...prev, id]);
    window.scrollTo({ top: 0 });
  };

  // パンくずで階層移動（元HTML goPath）。-1 でルート、i で i 番目まで。
  const handleNavigate = (index: number) => {
    setPath((prev) => (index < 0 ? [] : prev.slice(0, index + 1)));
  };

  // ヒーロー説明文（モード・タブに応じて切り替え）。
  const heroDescription = HERO_DESC[`${mode}-${tab}`];

  // 現在の階層で表示するノード（元HTML currentNodes()）。
  // path があればその末尾フォルダの children、無ければタブ直下のルートノード。
  const currentNodes: TreeNode[] = (() => {
    if (path.length === 0) return tree[tab];
    const node = findNode(tree[tab], path[path.length - 1]);
    return node && node.kind !== "group" ? node.children : tree[tab];
  })();

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー（タイトル固定 + モード/タブ連動の説明文） */}
      <GroupListHero description={heroDescription} />

      {/* 白い一覧枠。上部操作エリア → タブ → パンくず → 本文。 */}
      <GroupListPanel>
        <GroupListToolbar
          mode={mode}
          hasHonbuRole={hasHonbuRole}
          onModeChange={handleModeChange}
        />
        <GroupListTabs
          activeTab={tab}
          groupsCount={groupsCount}
          archiveCount={archiveCount}
          onChange={handleTabChange}
        />
        {/* 検索（G6/G7）はここに入る。 */}
        {/* パンくず（元: #breadcrumb）。ルートでは何も表示しない。 */}
        <GroupBreadcrumb
          tab={tab}
          path={path}
          nodes={tree[tab]}
          onNavigate={handleNavigate}
        />
        {/* 本文（一覧）。空状態（G8）は後続で詰める。 */}
        <GroupListContent
          nodes={currentNodes}
          onOpenFolder={handleOpenFolder}
        />
      </GroupListPanel>
    </div>
  );
}

export default GroupListView;
