// フォルダの一覧（親子関係のフラットな配列）を、画面で扱うツリーに組み立てる。
// グループ作成の格納先選び・フォルダ管理で共通に使う（元HTML fm.tree() の nodes / map）。

import type { FolderItem } from "@/types/group";

export type FolderTreeNode = {
  id: number;
  name: string;
  children: FolderTreeNode[];
  // 最上位から自分までのフォルダ（自分を含む。元HTML n.trail）。
  trail: FolderTreeNode[];
};

export type FolderTree = {
  // 最上位のフォルダ（parentId が null）。
  roots: FolderTreeNode[];
  // id → ノード。
  byId: Map<number, FolderTreeNode>;
};

// 並び順は受け取った配列の順（getFolders は id 順）。
export function toFolderTree(folders: FolderItem[]): FolderTree {
  const byId = new Map<number, FolderTreeNode>();
  const childrenOf = new Map<number | null, FolderItem[]>();
  folders.forEach((folder) => {
    const list = childrenOf.get(folder.parentId) ?? [];
    list.push(folder);
    childrenOf.set(folder.parentId, list);
  });

  const build = (
    parentId: number | null,
    parentTrail: FolderTreeNode[],
  ): FolderTreeNode[] =>
    (childrenOf.get(parentId) ?? []).map((folder) => {
      const node: FolderTreeNode = {
        id: folder.id,
        name: folder.name,
        children: [],
        trail: [],
      };
      node.trail = [...parentTrail, node];
      byId.set(node.id, node);
      node.children = build(folder.id, node.trail);
      return node;
    });

  return { roots: build(null, []), byId };
}

// 自分と、子フォルダを持つ子孫フォルダのうち、子を持つものだけ（元HTML withKids）。
// 「この中をまとめて開く／閉じる」の対象になる。
export function foldersWithChildren(node: FolderTreeNode): FolderTreeNode[] {
  if (node.children.length === 0) return [];
  return [node, ...node.children.flatMap(foldersWithChildren)];
}
