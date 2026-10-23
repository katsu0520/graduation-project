import { cache } from "react";
import { supabase } from "@/lib/supabase/server";
import { getCurrentUserId } from "@/lib/supabase/auth";
import {
  GROUP_CREATER_ROLE_NAMES,
  HONBU_ROLE_NAME,
  SAVARI_ROLE_NAME,
  SIGNUP_DEFAULT_GROUP_CATEGORIES,
} from "@/lib/constants";
import {
  hasUserHonbuRole,
  isAllUsersActive,
  getUserRoleName,
} from "@/lib/repository/profileRepository";
import { createNotice } from "@/lib/repository/noticeRepository";
import type {
  FolderItem,
  GroupCardItem,
  GroupListItem,
  GroupDetail,
  CreateGroupInput,
} from "@/types/group";
import type { OutboxGroups } from "@/types/outbox";
import type { Term } from "@/types/profile";

export const getUserGroupIds = cache(async (): Promise<number[]> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("user_groups")
    .select("group_id")
    .eq("user_id", userId);

  if (error) throw error;

  return data.map((userGroup) => userGroup.group_id);
});

export const getViewableGroupIds = cache(async (): Promise<number[]> => {
  if (!(await hasUserHonbuRole())) return getUserGroupIds();

  const { data, error } = await supabase.from("groups").select("id");

  if (error) throw error;

  return data.map((group) => group.id);
});

export const getGroups = cache(async (): Promise<GroupListItem[]> => {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("groups")
    .select("id, name, hashtag,category")
    .in("id", groupIds)
    .eq("archived", false)
    .order("id", { ascending: true });

  if (error) throw error;

  return data;
});

export async function getMyGroupCards(
  archived: boolean,
): Promise<GroupCardItem[]> {
  const userId = await getCurrentUserId();
  const isHonbu = await hasUserHonbuRole();
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, hashtag,category,description,starts_on,ends_on ,folder_id, image_path, user_groups(user_id, can_post)",
    )
    .in("id", groupIds)
    .eq("archived", archived)
    .order("id", { ascending: true });

  if (error) throw error;

  return data.map((group) => ({
    id: group.id,
    name: group.name,
    hashtag: group.hashtag,
    category: group.category,
    description: group.description,
    startsOn: group.starts_on,
    endsOn: group.ends_on,
    memberCount: group.user_groups.length,
    canPost:
      isHonbu ||
      (group.user_groups.find((userGroup) => userGroup.user_id === userId)
        ?.can_post ??
        false),
    folderId: group.folder_id,
    imagePath: group.image_path,
  }));
}

export async function getAllGroupCards(
  archived: boolean,
): Promise<GroupCardItem[]> {
  const userId = await getCurrentUserId();
  const isHonbu = await hasUserHonbuRole();

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, hashtag,category,description, starts_on,ends_on,folder_id, image_path, user_groups(user_id, can_post)",
    )
    .eq("archived", archived)
    .order("id", { ascending: true });

  if (error) throw error;

  return data.map((group) => ({
    id: group.id,
    hashtag: group.hashtag,
    category: group.category,
    name: group.name,
    description: group.description,
    startsOn: group.starts_on,
    endsOn: group.ends_on,
    memberCount: group.user_groups.length,
    canPost:
      isHonbu ||
      (group.user_groups.find((userGroup) => userGroup.user_id === userId)
        ?.can_post ??
        false),
    folderId: group.folder_id,
    imagePath: group.image_path,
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
  const groupIds = await getViewableGroupIds();
  if (!groupIds.includes(groupId)) return null;

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, hashtag, archived,description, category, image_path, starts_on, ends_on, user_groups(can_post, profiles(id, name, period_id, class_rooms(name)))",
    )
    .eq("id", groupId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    hashtag: data.hashtag,
    archived: data.archived,
    category: data.category,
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
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("user_groups")
    .select("groups!inner(id, name, hashtag,category)")
    .eq("user_id", userId)
    .eq("can_post", true)
    .eq("groups.archived", false);

  if (error) throw error;

  return data.map((userGroup) => userGroup.groups);
}

export async function getOutboxGroups(): Promise<OutboxGroups> {
  const userId = await getCurrentUserId();
  const [isHonbu, postableResult] = await Promise.all([
    hasUserHonbuRole(),
    supabase
      .from("user_groups")
      .select("groups!inner(id,name, hashtag, category)")
      .eq("user_id", userId)
      .eq("can_post", true),
  ]);

  if (postableResult.error) throw postableResult.error;
  const postable = postableResult.data.map((userGroup) => userGroup.groups);

  if (!isHonbu) return { honbu: [], savariOrNoRole: postable };

  const { data, error } = await supabase
    .from("groups")
    .select("id, name, hashtag, category")
    .eq("archived", false)
    .order("id", { ascending: true });

  if (error) throw error;

  return { honbu: data, savariOrNoRole: postable };
}

export async function canUserPostToGroup(
  groupId: number,
  roleId: number | null,
): Promise<boolean> {
  if (roleId !== null) {
    const roleName = await getUserRoleName(roleId);
    if (roleName === HONBU_ROLE_NAME) {
      const { data, error } = await supabase
        .from("groups")
        .select("id")
        .eq("id", groupId)
        .eq("archived", false)
        .maybeSingle();

      if (error) throw error;
      return data !== null;
    }

    if (roleName !== SAVARI_ROLE_NAME) return false;
  }
  const postableGroups = await getPostableGroups();
  return postableGroups.some((group) => group.id === groupId);
}

export async function canUserCreateGroup(): Promise<boolean> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles!inner(name)")
    .eq("user_id", userId)
    .in("roles.name", GROUP_CREATER_ROLE_NAMES);

  if (error) throw error;

  return data.length > 0;
}

export async function createGroup(groupInput: CreateGroupInput): Promise<void> {
  if (!(await canUserCreateGroup())) {
    throw new Error("グループを作成する権限がありません");
  }

  const userId = await getCurrentUserId();
  const isHonbu = await hasUserHonbuRole();
  const members = [
    ...(isHonbu ? [] : [{ userId: userId, canPost: true }]),
    ...groupInput.members.filter((member) => member.userId !== userId),
  ];

  if (
    members.length > 0 &&
    !(await isAllUsersActive(members.map((member) => member.userId)))
  ) {
    throw new Error("選択できないメンバーが含まれています");
  }

  const { data: group, error } = await supabase
    .from("groups")
    .insert({
      name: groupInput.name,
      hashtag: groupInput.hashtag,
      description: groupInput.description,
      // TODO: 作成フォームに分類・期間を追加したら入力値に置き換える
      category: "posse_group",
      starts_on: "2026-04-01",
      ends_on: "2027-03-31",
      created_by: userId,
    })
    .select("id")
    .single();

  if (error) throw error;

  try {
    if (members.length > 0) {
      const { error: memberError } = await supabase.from("user_groups").insert(
        members.map((member) => ({
          user_id: member.userId,
          group_id: group.id,
          can_post: member.canPost,
        })),
      );

      if (memberError) throw memberError;
    }

    if (groupInput.notice) {
      await createNotice({ ...groupInput.notice, groupId: group.id });
    }
  } catch (error) {
    await supabase.from("groups").delete().eq("id", group.id);
    throw error;
  }
}

export async function getSignupDefaultGroupIds(
  term: Term,
  classRoomId: number,
): Promise<number[]> {
  const [foldersResult, groupsResult] = await Promise.all([
    supabase.from("folders").select("id, parent_id, class_room_id, term"),
    supabase
      .from("groups")
      .select("id, folder_id")
      .in("category", SIGNUP_DEFAULT_GROUP_CATEGORIES)
      .eq("archived", false),
  ]);

  if (foldersResult.error) throw foldersResult.error;
  if (groupsResult.error) throw groupsResult.error;

  const folderById = new Map(
    foldersResult.data.map((folder) => [folder.id, folder]),
  );

  // 親フォルダをたどり、最も近いフォルダに設定された term / class_room_id を引き継ぐ
  const resolveFolder = (folderId: number | null) => {
    let resolvedTerm: Term | null = null;
    let resolvedClassRoomId: number | null = null;
    let folder = folderId === null ? undefined : folderById.get(folderId);
    while (folder) {
      resolvedTerm ??= folder.term;
      resolvedClassRoomId ??= folder.class_room_id;
      folder =
        folder.parent_id === null
          ? undefined
          : folderById.get(folder.parent_id);
    }
    return { term: resolvedTerm, classRoomId: resolvedClassRoomId };
  };

  return groupsResult.data
    .filter((group) => {
      const folder = resolveFolder(group.folder_id);
      return (
        (folder.term === null || folder.term === term) &&
        (folder.classRoomId === null || folder.classRoomId === classRoomId)
      );
    })
    .map((group) => group.id);
}

export async function addUserToGroups(
  userId: string,
  groupIds: number[],
): Promise<void> {
  if (groupIds.length === 0) return;

  const { error } = await supabase.from("user_groups").insert(
    groupIds.map((groupId) => ({
      user_id: userId,
      group_id: groupId,
      can_post: false,
    })),
  );

  if (error) throw error;
}
