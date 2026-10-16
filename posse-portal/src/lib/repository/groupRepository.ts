import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID, GROUP_CREATER_ROLE_NAMES } from "@/lib/constants";
import { isAllUsersActive } from "@/lib/repository/profileRepository";
import { createNotice } from "@/lib/repository/noticeRepository";
import type {
  FolderItem,
  GroupCardItem,
  GroupListItem,
  GroupDetail,
  CreateGroupInput,
} from "@/types/group";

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

export async function getMyGroupCards(
  archived: boolean,
): Promise<GroupCardItem[]> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("groups")
    .select("id, name, description, folder_id, user_groups(user_id, can_post)")
    .in("id", groupIds)
    .eq("archived", archived)
    .order("id", { ascending: true });

  if (error) throw error;

  return data.map((group) => ({
    id: group.id,
    name: group.name,
    description: group.description,
    memberCount: group.user_groups.length,
    canPost:
      group.user_groups.find(
        (userGroup) => userGroup.user_id === CURRENT_USER_ID,
      )?.can_post ?? false,
    folderId: group.folder_id,
  }));
}

export async function getAllGroupCards(
  archived: boolean,
): Promise<GroupCardItem[]> {
  const { data, error } = await supabase
    .from("groups")
    .select("id, name, description, folder_id,user_groups(user_id, can_post)")
    .eq("archived", archived)
    .order("id", { ascending: true });

  if (error) throw error;

  return data.map((group) => ({
    id: group.id,
    name: group.name,
    description: group.description,
    memberCount: group.user_groups.length,
    canPost:
      group.user_groups.find(
        (userGroup) => userGroup.user_id === CURRENT_USER_ID,
      )?.can_post ?? false,
    folderId: group.folder_id,
  }));
}

export async function getFolders(): Promise<FolderItem[]> {
  const { data, error } = await supabase
    .from("folders")
    .select("id, name, parent_id")
    .order("id", { ascending: true });

  if (error) throw error;

  return data.map((folder) => ({
    id: folder.id,
    name: folder.name,
    parentId: folder.parent_id,
  }));
}

export async function getGroupDetail(
  groupId: number,
): Promise<GroupDetail | null> {
  const groupIds = await getUserGroupIds();
  if (!groupIds.includes(groupId)) return null;

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, description, category, image_path, starts_on, ends_on, user_groups(can_post, profiles(id, name, period_id, class_rooms(name)))",
    )
    .eq("id", groupId)
    .eq("archived", false)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    description: data.description,
    typeLabel: data.category.startsWith("temporary_")
      ? "臨時グループ"
      : "定例グループ",
    imagePath: data.image_path,
    startsOn: data.starts_on,
    endsOn: data.ends_on,
    groupMembers: data.user_groups.map((userGroup) => ({
      userId: userGroup.profiles.id,
      name: userGroup.profiles.name,
      className: userGroup.profiles.class_rooms.name,
      periodLabel: `${userGroup.profiles.period_id.toFixed(1)}期生`,
      canPost: userGroup.can_post,
    })),
  };
}

export async function getPostableGroups(): Promise<GroupListItem[]> {
  const { data, error } = await supabase
    .from("user_groups")
    .select("groups!inner(id, name)")
    .eq("user_id", CURRENT_USER_ID)
    .eq("can_post", true)
    .eq("groups.archived", false);

  if (error) throw error;

  return data.map((userGroup) => userGroup.groups);
}

export async function canUserPostToGroup(groupId: number): Promise<boolean> {
  const postableGroups = await getPostableGroups();
  return postableGroups.some((group) => group.id === groupId);
}

export async function canUserCreateGroup(): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles!inner(name)")
    .eq("user_id", CURRENT_USER_ID)
    .in("roles.name", GROUP_CREATER_ROLE_NAMES);

  if (error) throw error;

  return data.length > 0;
}

export async function createGroup(groupInput: CreateGroupInput): Promise<void> {
  if (!(await canUserCreateGroup())) {
    throw new Error("グループを作成する権限がありません");
  }

  const members = [
    { userId: CURRENT_USER_ID, canPost: true },
    ...groupInput.members.filter((member) => member.userId !== CURRENT_USER_ID),
  ];

  if (!(await isAllUsersActive(members.map((member) => member.userId)))) {
    throw new Error("選択できないメンバーが含まれています");
  }

  const { data: group, error } = await supabase
    .from("groups")
    .insert({
      name: groupInput.name,
      description: groupInput.description,
      // TODO: 作成フォームに分類・期間を追加したら入力値に置き換える
      category: "posse_group",
      starts_on: "2026-04-01",
      ends_on: "2027-03-31",
      created_by: CURRENT_USER_ID,
    })
    .select("id")
    .single();

  if (error) throw error;

  try {
    const { error: memberError } = await supabase.from("user_groups").insert(
      members.map((member) => ({
        user_id: member.userId,
        group_id: group.id,
        can_post: member.canPost,
      })),
    );

    if (memberError) throw memberError;

    if (groupInput.notice) {
      await createNotice({ ...groupInput.notice, groupId: group.id });
    }
  } catch (error) {
    await supabase.from("groups").delete().eq("id", group.id);
    throw error;
  }
}
