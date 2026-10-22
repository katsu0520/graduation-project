"use client";

// グループ一覧の本文（元HTML の #group-content / renderNodes() / renderSearch()）。
//
// 2 つの表示モード:
//   通常（isSearching=false）… 現在階層のノードを描画（元HTML renderNodes）
//       section ノード（POSSE 生の 定例 / サバリ / 臨時）… 見出し + グリッド
//       それ以外（folder / group）… 見出しなしの 1 グリッド
//       ノードが空           … 空状態メッセージ（元HTML empty-state）
//   検索（isSearching=true） … 検索結果を描画（元HTML renderSearch）
//       見出し「検索結果 / N 件」 + 所属フォルダのパス（trail）付きグループカード
//       0 件                 … 0 件メッセージ（元HTML empty-state）

import GroupCard from "@/components/group/GroupCard";
import GroupFolderCard from "@/components/group/GroupFolderCard";
import type { TreeNode } from "@/types/group";
import type { GroupLeaf } from "@/types/groupTree";

type GroupListContentProps = {
  // 通常表示で描画するノード配列（元HTML currentNodes()）。
  nodes: TreeNode[];
  // フォルダを開く（元HTML openFolder）。
  onOpenFolder: (id: string) => void;
  // 検索中かどうか。
  isSearching: boolean;
  // 検索結果の葉（元HTML renderSearch の hits）。
  searchHits: GroupLeaf[];
};

// グリッド共通クラス（SP: 2列 gap10 / PC: auto-fill minmax 236px）。
const GRID_CLASS =
  "grid grid-cols-2 gap-[10px] lg:grid-cols-[repeat(auto-fill,minmax(236px,1fr))] lg:gap-[16px]";

// 空状態メッセージ（元HTML .empty-state）。
function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="text-muted px-[12px] py-[44px] text-center text-[14px] leading-[1.8]">
      <strong className="text-body-text mb-[2px] block text-[15px]">
        {title}
      </strong>
      {body}
    </div>
  );
}

// 1 枚のカード（元HTML cardOf）。folder は GroupFolderCard、group は GroupCard。
function renderCard(node: TreeNode, onOpenFolder: (id: string) => void) {
  if (node.kind === "group") {
    return <GroupCard key={node.id} node={node} />;
  }
  if (node.kind === "folder") {
    return <GroupFolderCard key={node.id} node={node} onOpen={onOpenFolder} />;
  }
  return null;
}

function GroupListContent({
  nodes,
  onOpenFolder,
  isSearching,
  searchHits,
}: GroupListContentProps) {
  // ===== 検索結果（元HTML renderSearch）=====
  if (isSearching) {
    return (
      <div>
        {/* 見出し（件数つき。元: .g-section-head / 元SP .gsec-head） */}
        <div className="mb-[8px] flex flex-wrap items-baseline gap-[8px] pt-[4px] lg:mb-[14px] lg:gap-[10px] lg:pt-0">
          <h2 className="text-text text-[15px] font-bold lg:text-[17px] lg:font-extrabold">
            検索結果
          </h2>
          <span className="text-muted text-[11px] lg:text-[12.5px]">
            <span className="text-brand font-bold">{searchHits.length}</span>{" "}
            件のグループが見つかりました
          </span>
        </div>
        {searchHits.length === 0 ? (
          // 0 件（元HTML empty-state）
          <EmptyState
            title="条件に一致するグループはありません"
            body="キーワードや期間などの条件を変えて、もう一度お試しください。"
          />
        ) : (
          <div className={GRID_CLASS}>
            {searchHits.map((hit) => (
              <GroupCard key={hit.node.id} node={hit.node} trail={hit.trail} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ===== 通常表示（元HTML renderNodes）=====
  // ノードが空なら空状態（元HTML empty-state）。
  if (nodes.length === 0) {
    return (
      <EmptyState
        title="表示できるグループがありません"
        body="グループに参加すると、ここに表示されます。"
      />
    );
  }

  const sections = nodes.filter((n) => n.kind === "section");
  const rest = nodes.filter((n) => n.kind !== "section");

  return (
    <div>
      {/* セクション（見出し付きグループ束 = POSSE 生の 定例 / サバリ / 臨時） */}
      {sections.map((section) => {
        if (section.kind !== "section") return null;
        return (
          // 元: .g-section（section 間は上マージン / SP 18px / PC 26px）
          <div key={section.id} className="[&+&]:mt-[18px] lg:[&+&]:mt-[26px]">
            {/* 元: .g-section-head / 元SP .gsec-head（見出し + 補足） */}
            <div className="mb-[8px] flex flex-wrap items-baseline gap-[8px] pt-[4px] lg:mb-[14px] lg:gap-[10px] lg:pt-0">
              <h2 className="text-text text-[15px] font-bold lg:text-[17px] lg:font-extrabold">
                {section.name}
              </h2>
              <span className="text-muted text-[11px] lg:text-[12.5px]">
                {section.desc}
              </span>
            </div>
            <div className={GRID_CLASS}>
              {section.children.map((child) => renderCard(child, onOpenFolder))}
            </div>
          </div>
        );
      })}

      {/* セクション以外（folder / group）を見出しなしの 1 グリッドで（元: rest） */}
      {rest.length > 0 && (
        <div
          className={sections.length > 0 ? "mt-[18px] lg:mt-[26px]" : undefined}
        >
          <div className={GRID_CLASS}>
            {rest.map((node) => renderCard(node, onOpenFolder))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupListContent;
