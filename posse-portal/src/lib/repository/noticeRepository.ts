import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";
import { getUserGroupIds } from "@/lib/repository/groupRepository";
import type {
  NoticeDetail,
  NoticeListItem,
  NoticeListItemWithAuthor,
} from "@/types/notice";

export async function getNotices(
  groupId?: number,
): Promise<NoticeListItemWithAuthor[]> {
  const groupIds = await getUserGroupIds();
  const targetGroupIds =
    groupId === undefined ? groupIds : groupIds.filter((id) => id === groupId);
  if (targetGroupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, group_id, title, created_at, groups!inner(name), author:profiles!author_id(name)",
    )
    .in("group_id", targetGroupIds)
    .eq("groups.archived", false)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((notice) => ({
    id: notice.id,
    groupId: notice.group_id,
    groupName: notice.groups.name,
    title: notice.title,
    authorName: notice.author.name,
    publishedAt: notice.created_at,
  }));
}

export async function getUnreadNotices(): Promise<NoticeListItem[]> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("notices")
    .select("id,group_id, title, created_at,groups(name),notice_reads()")
    .in("group_id", groupIds)
    .eq("show_in_group", true)
    .eq("notice_reads.user_id", CURRENT_USER_ID)
    .is("notice_reads", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((notice) => ({
    id: notice.id,
    groupId: notice.group_id,
    groupName: notice.groups.name,
    title: notice.title,
    publishedAt: notice.created_at,
  }));
}

export async function getNoticeDetail(
  noticeId: number,
): Promise<NoticeDetail | null> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return null;

  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title, body, created_at, groups(name), author:profiles!author_id(name)",
    )
    .eq("id", noticeId)
    .in("group_id", groupIds)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    groupName: data.groups.name,
    title: data.title,
    body: data.body ?? "",
    authorName: data.author.name,
    publishedAt: data.created_at,
  };
}

export async function markNoticeAsRead(noticeId: number): Promise<void> {
  const { error } = await supabase
    .from("notice_reads")
    .upsert(
      { notice_id: noticeId, user_id: CURRENT_USER_ID },
      { onConflict: "notice_id,user_id", ignoreDuplicates: true },
    );

  if (error) throw error;
}
