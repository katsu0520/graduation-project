"use client";

// グループ一覧の本文（元HTML の #group-content / renderNodes()）。
// 現在の階層のノード配列を受け取り、次のルールで描画する:
//   section ノード … 見出し（.g-section-head）+ グリッド（.g-grid）
//   それ以外（group / folder）… 見出しなしの 1 グリッドにまとめる（元HTML の rest）
//
// 元HTML renderNodes:
//   const sections = nodes.filter(section);
//   const rest     = nodes.filter(!section);
//   sections をそれぞれ「見出し + グリッド」で描画、rest があれば末尾に 1 グリッド。
//
// G5 でフォルダカード（GroupFolderCard）と階層移動（onOpenFolder）を接続する。
// 空状態メッセージは G8 で追加する。

import GroupCard from "@/components/groupList/GroupCard";
import GroupFolderCard from "@/components/groupList/GroupFolderCard";
import type { TreeNode } from "@/lib/dummy/groupList.data";

type GroupListContentProps = {
  // 現在の階層で表示するノード配列（元HTML currentNodes()）。
  nodes: TreeNode[];
  // フォルダを開く（元HTML openFolder）。
  onOpenFolder: (id: string) => void;
};

// グリッド共通クラス（元: .g-grid）。
const GRID_CLASS =
  "grid grid-cols-[repeat(auto-fill,minmax(236px,1fr))] gap-[16px]";

// 1 枚のカード（元HTML cardOf）。folder は GroupFolderCard、group は GroupCard。
function renderCard(node: TreeNode, onOpenFolder: (id: string) => void) {
  if (node.kind === "group") {
    return <GroupCard key={node.id} node={node} />;
  }
  if (node.kind === "folder") {
    return <GroupFolderCard key={node.id} node={node} onOpen={onOpenFolder} />;
  }
  // section は renderNodes 側で処理するためここには来ない。
  return null;
}

function GroupListContent({ nodes, onOpenFolder }: GroupListContentProps) {
  const sections = nodes.filter((n) => n.kind === "section");
  const rest = nodes.filter((n) => n.kind !== "section");

  return (
    <div>
      {/* セクション（見出し付きグループ束） */}
      {sections.map((section) => {
        // section ノードであることは filter 済み。
        if (section.kind !== "section") return null;
        return (
          // 元: .g-section（section 間は上マージン 26px）
          <div key={section.id} className="[&+&]:mt-[26px]">
            {/* 元: .g-section-head（見出し + 補足） */}
            <div className="mb-[14px] flex flex-wrap items-baseline gap-[10px]">
              <h2 className="text-text text-[17px] font-extrabold">
                {section.name}
              </h2>
              <span className="text-muted text-[12.5px]">{section.desc}</span>
            </div>
            {/* 元: .g-grid（auto-fill / minmax(236px,1fr) / gap:16px） */}
            <div className={GRID_CLASS}>
              {section.children.map((child) =>
                renderCard(child, onOpenFolder),
              )}
            </div>
          </div>
        );
      })}

      {/* セクション以外（group / folder）を見出しなしの 1 グリッドで（元: rest） */}
      {rest.length > 0 && (
        <div className={sections.length > 0 ? "mt-[26px]" : undefined}>
          <div className={GRID_CLASS}>
            {rest.map((node) => renderCard(node, onOpenFolder))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupListContent;
