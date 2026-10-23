"use client";

import { useState } from "react";
import GroupListHero from "@/components/group/GroupListHero";
import GroupListToolbar from "@/components/group/GroupListToolbar";
import GroupListTabs from "@/components/group/GroupListTabs";
import GroupListPanel from "@/components/group/GroupListPanel";
import GroupBreadcrumb from "@/components/group/GroupBreadcrumb";
import GroupListContent from "@/components/group/GroupListContent";
import GroupFilterPanel from "@/components/group/GroupFilterPanel";
import {
  findNode,
  buildFolderTree,
  countGroups,
  leaves,
} from "@/types/groupTree";
import type {
  GroupCardItem,
  FolderItem,
  GroupNode,
  GroupTab,
  GroupMode,
  SectionNode,
  GroupCategory,
  TreeNode,
} from "@/types/group";
import {
  type AppliedFilter,
  conditionCount,
  matches,
} from "@/lib/dummy/groupList.filter";

type GroupListViewProps = {
  hasHonbuRole: boolean;
  canCreateGroup: boolean;
  myGroups: GroupCardItem[];
  myArchivedGroups: GroupCardItem[];
  allGroups: GroupCardItem[];
  allArchivedGroups: GroupCardItem[];
  folders: FolderItem[];
};

// ヒーロー説明文（元HTML HERO_DESC）。キーは `${mode}-${tab}`。
const HERO_DESC: Record<string, string> = {
  "posse-groups":
    "自分に閲覧権限があるグループです。定例グループとサバリグループと臨時イベントに分けて表示します。",
  "posse-archive":
    "期間を終えてアーカイブされたグループです。フォルダにまとめられ、閲覧のみできます。",
  "hq-groups":
    "本部生として、フォルダ階層をたどってすべてのグループを閲覧できます。",
  "hq-archive":
    "本部生として、過去のグループをフォルダ階層からすべて閲覧できます。",
};

function toGroupNode(group: GroupCardItem): GroupNode {
  return {
    kind: "group",
    id: String(group.id),
    category: group.category,
    tag: group.hashtag,
    name: group.name,
    desc: group.description,
    members: group.memberCount,
    from: group.startsOn.replaceAll("-", "/"),
    to: group.endsOn.replaceAll("-", "/"),
    href: `/group/${group.id}`,
    type: "regular",
    viewOnly: !group.canPost,
    img: group.imagePath ?? undefined,
  };
}

// 本部モードでない通常タブのカードは、表示名もハッシュタグにする。
function toMyGroupNode(group: GroupCardItem): GroupNode {
  return { ...toGroupNode(group), name: group.hashtag };
}

// 本部生モードのカードは、詳細のタイトルを name にするため mode=hq を付けて開く。
function toHqGroupNode(group: GroupCardItem): GroupNode {
  return { ...toGroupNode(group), href: `/group/${group.id}?mode=hq` };
}

const GROUP_SECTIONS: {
  id: string;
  name: string;
  desc: string;
  categories: GroupCategory[];
}[] = [
  {
    id: "section-regular",
    name: "定例グループ",
    desc: "定期的に活動するグループです",
    categories: ["mu", "yokomoku_group", "posse_group", "harbors"],
  },
  {
    id: "section-savari",
    name: "サバリグループ",
    desc: "サバリが運営するグループです",
    categories: ["savari_group"],
  },
  {
    id: "section-temporary",
    name: "臨時グループ",
    desc: "イベントなどで期間限定で作られたグループです",
    categories: ["temporary_headquarters_group", "temporary_savari_group"],
  },
];

// グループを category ごとのセクションに分ける（0 件のセクションは出さない）。
function toGroupSections(groups: GroupCardItem[]): SectionNode[] {
  return GROUP_SECTIONS.map((section): SectionNode => ({
    kind: "section",
    id: section.id,
    name: section.name,
    desc: section.desc,
    children: groups
      .filter((group) => section.categories.includes(group.category))
      .map(toMyGroupNode),
  })).filter((section) => section.children.length > 0);
}

function toArchiveGroupNode(group: GroupCardItem): GroupNode {
  return {
    ...toGroupNode(group),
    archived: true,
    viewOnly: true,
  };
}

function GroupListView({
  hasHonbuRole,
  canCreateGroup,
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
  // 検索パネルの開閉（元HTML setFilterOpen）。
  const [filterOpen, setFilterOpen] = useState(false);
  // 確定した検索条件（元HTML state.applied）。null で検索なし。
  const [applied, setApplied] = useState<AppliedFilter | null>(null);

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
          groups: toGroupSections(myGroups),
          archive: toFolderTree(myArchivedGroups, toArchiveGroupNode),
        }
      : {
          groups: toFolderTree(allGroups, toHqGroupNode),
          archive: toFolderTree(allArchivedGroups, toArchiveGroupNode),
        };
  // タブの件数（元HTML renderTabs の countGroups）。
  const groupsCount = countGroups(tree.groups);
  const archiveCount = countGroups(tree.archive);
  const rootNodes = tree[tab];

  // 検索を出せる面か（元HTML searchable）: POSSE 生の通常一覧（posse × groups）では非表示。
  const canSearch = !(mode === "posse" && tab === "groups");

  // 適用中の有効条件数（元HTML conditionCount）。検索不可の面では 0。
  const activeCount = canSearch ? conditionCount(applied) : 0;

  // モード・タブ変更時に検索条件・パネルをリセットする（元HTML resetView）。
  const resetView = () => {
    setPath([]);
    setApplied(null);
    setFilterOpen(false);
  };

  // モード切替（元HTML setMode）。本部権限が無ければ hq に切り替えない。
  const handleModeChange = (next: GroupMode) => {
    if (next === "hq" && !hasHonbuRole) return;
    setMode(next);
    setTab("groups");
    resetView();
  };

  // タブ切替（元HTML setTab）。
  const handleTabChange = (next: GroupTab) => {
    setTab(next);
    resetView();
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

  // 検索の確定（元HTML applyFilters）。階層はルートへ戻す。
  const handleApplyFilter = (next: AppliedFilter) => {
    setApplied(next);
    setPath([]);
  };

  // 検索条件のクリア（元HTML clearFilters）。
  const handleClearFilter = () => {
    setApplied(null);
  };

  // ヒーロー説明文（モード・タブに応じて切り替え）。
  const heroDescription = HERO_DESC[`${mode}-${tab}`];

  // 検索中（有効条件が 1 つ以上）かどうか。検索中は階層ではなく検索結果を表示する。
  const isSearching = activeCount > 0 && applied !== null;

  // 現在の階層で表示するノード（元HTML currentNodes()）。
  // path があればその末尾フォルダの children、無ければタブ直下のルートノード。
  const currentNodes: TreeNode[] = (() => {
    if (path.length === 0) return tree[tab];
    const node = findNode(tree[tab], path[path.length - 1]);
    return node && node.kind !== "group" ? node.children : tree[tab];
  })();

  // 検索結果（元HTML renderSearch の hits）。現在モード・タブ配下の葉を条件で絞り込む。
  const searchHits =
    isSearching && applied
      ? leaves(rootNodes).filter((leaf) => matches(leaf, applied))
      : [];

  return (
    // 元PC: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px )
    // SP  : 元SP .page ( flex-col / gap:10px / padding:10px 12px / max-w:560px / 中央 )
    //       ※ 下部タブバー分の余白は (main)/layout.tsx が付与するためここでは持たない。
    <div className="mx-auto flex max-w-[560px] min-w-0 flex-col gap-[10px] overflow-x-hidden px-[12px] pt-[10px] pb-0 lg:mx-0 lg:max-w-none lg:gap-[22px] lg:px-[32px] lg:pt-[22px] lg:pb-[40px]">
      {/* ===== SP（lg 未満）: ヒーロー（元SP HTML .phero） ===== */}
      <section
        className="relative overflow-hidden rounded-[16px] px-[16px] py-[14px] text-white lg:hidden"
        style={{
          background:
            "linear-gradient(120deg,#58B8E8 0%,#8DDBEA 40%,#B9C8F2 75%,#F4B7A5 100%)",
        }}
      >
        <h1 className="relative z-[1] text-[18px] font-extrabold [text-shadow:0_1px_10px_rgba(23,59,99,0.22)]">
          グループ一覧
        </h1>
        <p className="relative z-[1] mt-[2px] text-[12px] leading-[1.6] opacity-95">
          {heroDescription}
        </p>
      </section>

      {/* ===== PC（lg 以上）: ヒーロー（マスク背景つき GroupListHero） ===== */}
      <div className="hidden lg:block">
        <GroupListHero description={heroDescription} />
      </div>

      {/* 白い一覧枠。上部操作エリア → タブ → 検索 → パンくず → 本文。 */}
      <GroupListPanel>
        <GroupListToolbar
          mode={mode}
          hasHonbuRole={hasHonbuRole}
          canCreateGroup={canCreateGroup}
          onModeChange={handleModeChange}
        />
        <GroupListTabs
          activeTab={tab}
          groupsCount={groupsCount}
          archiveCount={archiveCount}
          onChange={handleTabChange}
        />
        {/* 検索条件パネル（POSSE 生の通常一覧では非表示 = canSearch）。
            key でモード/タブ変更時にフォーム下書きを初期化する。 */}
        {canSearch && (
          <GroupFilterPanel
            key={`${mode}-${tab}`}
            isOpen={filterOpen}
            onToggle={() => setFilterOpen((v) => !v)}
            activeCount={activeCount}
            isHq={mode === "hq"}
            rootNodes={rootNodes}
            onApply={handleApplyFilter}
            onClear={handleClearFilter}
          />
        )}
        {/* パンくず（検索中は非表示。元: #breadcrumb）。ルートでは何も表示しない。 */}
        {!isSearching && (
          <GroupBreadcrumb
            tab={tab}
            path={path}
            nodes={tree[tab]}
            onNavigate={handleNavigate}
          />
        )}
        {/* 本文: 検索中は検索結果、そうでなければ現在階層のノード。
            検索結果の見出し・件数・所属パス・空状態は G8 で仕上げる。 */}
        <GroupListContent
          nodes={currentNodes}
          onOpenFolder={handleOpenFolder}
          isSearching={isSearching}
          searchHits={searchHits}
        />
      </GroupListPanel>
    </div>
  );
}

export default GroupListView;
