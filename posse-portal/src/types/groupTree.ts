import type {
  FolderItem,
  GroupCardItem,
  TreeNode,
  GroupNode,
  FolderNode,
} from "@/types/group";

export function countGroups(nodes: TreeNode[]): number {
  return nodes.reduce(
    (sum, node) =>
      sum + (node.kind === "group" ? 1 : countGroups(node.children)),
    0,
  );
}

export function findNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.kind !== "group") {
      const found = findNode(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

export function buildFolderTree(
  folders: FolderItem[],
  groups: GroupCardItem[],
  toNode: (group: GroupCardItem) => GroupNode,
  parentId: number,
  isTop: boolean,
): TreeNode[] {
  const childFolders = folders
    .filter((folder) => folder.parentId === parentId)
    .map((folder): FolderNode => ({
      kind: "folder",
      id: `folder-${folder.id}`,
      name: folder.name,
      desc: "",
      children: buildFolderTree(folders, groups, toNode, folder.id, false),
      top: isTop,
    }))
    .filter((folder) => countGroups(folder.children) > 0);

  const childGroups = groups
    .filter((group) => group.folderId === parentId)
    .map(toNode);

  return [...childFolders, ...childGroups];
}
