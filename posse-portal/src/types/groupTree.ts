import type { TreeNode } from "@/types/group";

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
