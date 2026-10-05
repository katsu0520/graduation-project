import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";
import type { GroupListItem, GroupWithNotices } from "@/types/group";

export async function getUserGroupIds(): Promise<number[]> {
  const { data, error } = await supabase
    .from("user_groups")
    .select("group_id")
    .eq("user_id", CURRENT_USER_ID);

  if (error) throw error;

  return data.map((userGroup) => userGroup.group_id);
}

export async function getGroups(): Promise<GroupListItem[]> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("groups")
    .select("id, name")
    .in("id", groupIds)
    .eq("archived", false)
    .order("id", { ascending: true });

  if (error) throw error;

  return data;
}

export async function getGroupWithNotices(
  groupId: number,
): Promise<GroupWithNotices | null> {
  const groupIds = await getUserGroupIds();
  if (!groupIds.includes(groupId)) return null;

  const { data, error } = await supabase
    .from("groups")
    .select("id, name, notices(id, title, created_at)")
    .eq("id", groupId)
    .eq("archived", false)
    .eq("notices.show_in_group", true)
    .order("created_at", { referencedTable: "notices", ascending: false })
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    notices: data.notices.map((notice) => ({
      id: notice.id,
      title: notice.title,
      publishedAt: notice.created_at,
    })),
  };
}
