import { groups } from "@/lib/dummy/groupData";
import type { Group } from "@/types/group";

export async function getGroups(): Promise<Group[]> {
  return groups;
}
