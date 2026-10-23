import { supabase } from "@/lib/supabase/server";
import {
  NOTICE_ATTACHMENT_BUCKET,
  NOTICE_ATTACHMENT_URL_EXPIRES_IN,
  HONBU_ROLE_NAME,
  SAVARI_ROLE_NAME,
} from "@/lib/constants";
import {
  canUserPostToGroup,
  getUserGroupIds,
  getViewableGroupIds,
} from "@/lib/repository/groupRepository";
import type {
  CreateNoticeInput,
  DmListItem,
  GroupNotice,
  NoticeContentInput,
  NoticeDetail,
  NoticeListItem,
  NoticeTableItem,
  CreateDirectMessageInput,
  RecommendedNoticeItem,
} from "@/types/notice";
import { getCurrentUserId } from "@/lib/supabase/auth";

import type { Attachment } from "@/types/attachment";
import { getUserRoleName, isAllUsersActive } from "./profileRepository";

export async function getNotices(): Promise<NoticeTableItem[]> {
  const userId = await getCurrentUserId();
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title, body,created_at, groups!inner(id, hashtag,category), author:profiles!author_id(name),role:roles!role_id(name), notice_reads(user_id), notice_favorites(user_id)",
    )
    .in("group_id", groupIds)
    .eq("groups.archived", false)
    .eq("notice_reads.user_id", userId)
    .eq("notice_favorites.user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((notice) => ({
    id: notice.id,
    groupId: notice.groups.id,
    groupHashtag: notice.groups.hashtag,
    groupCategory: notice.groups.category,
    title: notice.title,
    body: notice.body ?? "",
    authorName: notice.author.name,
    senderRoleName: notice.role?.name ?? null,
    isRead: notice.notice_reads.length > 0,
    publishedAt: notice.created_at,
    isFavorite: notice.notice_favorites.length > 0,
  }));
}

export async function getUnreadNotices(): Promise<NoticeListItem[]> {
  const userId = await getCurrentUserId();
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title, created_at,groups!inner(id,hashtag, category),notice_reads()",
    )
    .in("group_id", groupIds)
    .eq("notice_reads.user_id", userId)
    .is("notice_reads", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((notice) => ({
    id: notice.id,
    groupId: notice.groups.id,
    groupHashtag: notice.groups.hashtag,
    groupCategory: notice.groups.category,
    title: notice.title,
    publishedAt: notice.created_at,
  }));
}

export async function getRecommendedNotices(): Promise<
  RecommendedNoticeItem[]
> {
  const groupIds = await getUserGroupIds();
  if (groupIds.length === 0) return [];

  const { data, error } = await supabase
    .from("notices")
    .select("id, title, body, groups!inner(id, hashtag, category, image_path)")
    .in("group_id", groupIds)
    .gt("recommended_until", new Date().toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((notice) => ({
    id: notice.id,
    groupId: notice.groups.id,
    title: notice.title,
    body: notice.body ?? "",
    groupHashtag: notice.groups.hashtag,
    groupCategory: notice.groups.category,
    groupImagePath: notice.groups.image_path,
  }));
}

export async function getUnreadDms(): Promise<DmListItem[]> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title, created_at, direct_messages!inner(recipient_id),notice_reads()",
    )
    .eq("direct_messages.recipient_id", userId)
    .eq("notice_reads.user_id", userId)
    .is("notice_reads", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((dm) => ({
    id: dm.id,
    title: dm.title,
    publishedAt: dm.created_at,
  }));
}

export async function getNoticeDetail(
  noticeId: number,
): Promise<NoticeDetail | null> {
  const [userId, groupIds, { data, error }] = await Promise.all([
    getCurrentUserId(),
    getUserGroupIds(),
    supabase
      .from("notices")
      .select(
        "id, group_id, author_id, title, body, created_at, groups(hashtag, category), direct_messages(recipient_id),author:profiles!author_id(name),role:roles!role_id(name),notice_attachments(path, file_name), tasks(id, title, due_at, form_url, is_required)",
      )
      .eq("id", noticeId)
      .maybeSingle(),
  ]);

  if (error) throw error;
  if (!data) return null;

  const canView =
    data.group_id !== null
      ? groupIds.includes(data.group_id)
      : data.direct_messages?.recipient_id === userId;
  if (!canView) return null;

  let attachments: Attachment[] = [];
  if (data.notice_attachments.length > 0) {
    const { data: signedUrls, error: urlError } = await supabase.storage
      .from(NOTICE_ATTACHMENT_BUCKET)
      .createSignedUrls(
        data.notice_attachments.map((attachment) => attachment.path),
        NOTICE_ATTACHMENT_URL_EXPIRES_IN,
      );

    if (urlError) throw urlError;

    attachments = data.notice_attachments.map((attachment, index) => {
      const signedUrl = signedUrls[index].signedUrl;
      if (!signedUrl) {
        throw new Error("添付ファイルのURLを発行できませんでした");
      }
      return { name: attachment.file_name, url: signedUrl };
    });
  }

  return {
    id: data.id,
    groupId: data.group_id,
    groupHashtag: data.groups?.hashtag ?? null,
    groupCategory: data.groups?.category ?? null,
    title: data.title,
    body: data.body ?? "",
    authorName: data.author.name,
    senderRoleName: data.role?.name ?? null,
    attachments,
    publishedAt: data.created_at,
    tasks: data.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      dueAt: task.due_at,
      formUrl: task.form_url,
      isRequired: task.is_required,
    })),
  };
}

export async function getGroupNotices(groupId: number): Promise<GroupNotice[]> {
  const userId = await getCurrentUserId();
  const groupIds = await getViewableGroupIds();
  if (!groupIds.includes(groupId)) return [];

  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, title, body, created_at, author:profiles!author_id(name),role:roles!role_id(name),notice_reads(user_id), notice_attachments(path, file_name), tasks(id), notice_comments(id, body, created_at, author_id, author:profiles!author_id(name, user_roles(roles(name))), notice_comment_likes(user_id)), notice_comment_reads(seen_at)",
    )
    .eq("group_id", groupId)
    .eq("notice_reads.user_id", userId)
    .eq("notice_comment_reads.user_id", userId)
    .order("created_at", { ascending: false })
    .order("created_at", {
      referencedTable: "notice_comments",
      ascending: true,
    });

  if (error) throw error;

  const attachmentPaths = data.flatMap((notice) =>
    notice.notice_attachments.map((attachment) => attachment.path),
  );
  let signedUrlByPath = new Map<string | null, string | null>();
  if (attachmentPaths.length > 0) {
    const { data: signedUrls, error: urlError } = await supabase.storage
      .from(NOTICE_ATTACHMENT_BUCKET)
      .createSignedUrls(attachmentPaths, NOTICE_ATTACHMENT_URL_EXPIRES_IN);

    if (urlError) throw urlError;

    signedUrlByPath = new Map(
      signedUrls.map((signedUrl) => [signedUrl.path, signedUrl.signedUrl]),
    );
  }

  return data.map((notice) => ({
    id: notice.id,
    title: notice.title,
    body: notice.body ?? "",
    authorName: notice.author.name,
    senderRoleName: notice.role?.name ?? null,
    attachments: notice.notice_attachments.flatMap((attachment) => {
      const url = signedUrlByPath.get(attachment.path);
      return url ? [{ name: attachment.file_name, url }] : [];
    }),
    publishedAt: notice.created_at,
    isRead: notice.notice_reads.length > 0,
    taskIds: notice.tasks.map((task) => task.id),
    comments: notice.notice_comments.map((comment) => ({
      id: comment.id,
      authorName: comment.author.name,
      authorRoleNames: comment.author.user_roles.map(
        (userRole) => userRole.roles.name,
      ),
      body: comment.body,
      likeCount: comment.notice_comment_likes.length,
      isLiked: comment.notice_comment_likes.some(
        (like) => like.user_id === userId,
      ),
    })),
    unseenCommentCount: notice.notice_comments.filter((comment) => {
      const seenAt = notice.notice_comment_reads[0]?.seen_at;
      return (
        comment.author_id !== userId &&
        (!seenAt || new Date(comment.created_at) > new Date(seenAt))
      );
    }).length,
  }));
}

export async function createNoticeComment(
  noticeId: number,
  body: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  if (!(await canUserViewNotice(noticeId)))
    throw new Error("このお知らせにコメントできません");
  const { error } = await supabase
    .from("notice_comments")
    .insert({ notice_id: noticeId, author_id: userId, body });
  if (error) throw error;
}

export async function addNoticeCommentLike(commentId: number): Promise<void> {
  const userId = await getCurrentUserId();
  const { data: comment, error: commentError } = await supabase
    .from("notice_comments")
    .select("notice_id")
    .eq("id", commentId)
    .single();
  if (commentError) throw commentError;
  if (!(await canUserViewNotice(comment.notice_id)))
    throw new Error("このコメントにはリアクションできません");

  const { error } = await supabase
    .from("notice_comment_likes")
    .upsert(
      { comment_id: commentId, user_id: userId },
      { onConflict: "comment_id,user_id", ignoreDuplicates: true },
    );
  if (error) throw error;
}

export async function removeNoticeCommentLike(
  commentId: number,
): Promise<void> {
  const userId = await getCurrentUserId();
  const { error } = await supabase
    .from("notice_comment_likes")
    .delete()
    .eq("comment_id", commentId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function markNoticeCommentAsSeen(noticeId: number): Promise<void> {
  const userId = await getCurrentUserId();
  const { error } = await supabase.from("notice_comment_reads").upsert(
    {
      notice_id: noticeId,
      user_id: userId,
      seen_at: new Date().toISOString(),
    },
    { onConflict: "notice_id,user_id" },
  );
  if (error) throw error;
}

// 自分のグループのお知らせ、または自分宛ての DM なら true（getNoticeDetail と同じ判定）。
export async function canUserReadNotice(noticeId: number): Promise<boolean> {
  const userId = await getCurrentUserId();
  const groupIds = await getUserGroupIds();

  const { data, error } = await supabase
    .from("notices")
    .select("group_id, direct_messages(recipient_id)")
    .eq("id", noticeId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return false;

  return data.group_id !== null
    ? groupIds.includes(data.group_id)
    : data.direct_messages?.recipient_id === userId;
}

export async function markNoticeAsRead(noticeId: number): Promise<void> {
  const userId = await getCurrentUserId();
  const { error } = await supabase
    .from("notice_reads")
    .upsert(
      { notice_id: noticeId, user_id: userId },
      { onConflict: "notice_id,user_id", ignoreDuplicates: true },
    );

  if (error) throw error;
}

export async function createNotice(
  noticeInput: CreateNoticeInput,
): Promise<void> {
  const userId = await getCurrentUserId();
  if (!(await canUserPostToGroup(noticeInput.groupId, noticeInput.roleId))) {
    throw new Error("このグループには投稿できません");
  }

  const { data: notice, error } = await supabase
    .from("notices")
    .insert({
      group_id: noticeInput.groupId,
      author_id: userId,
      role_id: noticeInput.roleId,
      title: noticeInput.title,
      body: noticeInput.body,
      recommended_until: noticeInput.recommendedUntil,
    })
    .select("id")
    .single();

  if (error) throw error;

  await saveNoticeContents(notice.id, noticeInput);
}

export async function createDirectMessage(
  dmInput: CreateDirectMessageInput,
): Promise<void> {
  const userId = await getCurrentUserId();
  const roleName = await getUserRoleName(dmInput.roleId);
  if (roleName !== HONBU_ROLE_NAME && roleName !== SAVARI_ROLE_NAME) {
    throw new Error("DMを送る権限がありません");
  }
  if (!(await isAllUsersActive([dmInput.recipientId]))) {
    throw new Error("この相手にはDMを送れません");
  }

  const { data: notice, error } = await supabase
    .from("notices")
    .insert({
      group_id: null,
      author_id: userId,
      role_id: dmInput.roleId,
      title: dmInput.title,
      body: dmInput.body,
    })
    .select("id")
    .single();

  if (error) throw error;

  const { error: dmError } = await supabase
    .from("direct_messages")
    .insert({ notice_id: notice.id, recipient_id: dmInput.recipientId });

  if (dmError) {
    await supabase.from("notices").delete().eq("id", notice.id);
    throw dmError;
  }

  await saveNoticeContents(notice.id, dmInput);
}

async function saveNoticeContents(
  noticeId: number,
  noticeContents: NoticeContentInput,
): Promise<void> {
  const uploadedPaths: string[] = [];

  try {
    if (noticeContents.attachments.length > 0) {
      for (const file of noticeContents.attachments) {
        const path = `${noticeId}/${crypto.randomUUID()}`;
        const { error: uploadError } = await supabase.storage
          .from(NOTICE_ATTACHMENT_BUCKET)
          .upload(path, file, { contentType: file.type });

        if (uploadError) throw uploadError;
        uploadedPaths.push(path);
      }

      const { error: attachmentError } = await supabase
        .from("notice_attachments")
        .insert(
          noticeContents.attachments.map((file, index) => ({
            notice_id: noticeId,
            path: uploadedPaths[index],
            file_name: file.name,
            mime_type: file.type,
          })),
        );

      if (attachmentError) throw attachmentError;
    }

    if (noticeContents.tasks.length > 0) {
      const { error: taskError } = await supabase.from("tasks").insert(
        noticeContents.tasks.map((task) => ({
          notice_id: noticeId,
          title: task.title,
          body: task.body,
          due_at: task.dueAt,
          form_url: task.formUrl,
          is_required: task.isRequired,
        })),
      );

      if (taskError) throw taskError;
    }
  } catch (error) {
    if (uploadedPaths.length > 0) {
      await supabase.storage
        .from(NOTICE_ATTACHMENT_BUCKET)
        .remove(uploadedPaths);
    }
    await supabase.from("notices").delete().eq("id", noticeId);
    throw error;
  }
}

export async function addNoticeFavorite(noticeId: number): Promise<void> {
  const userId = await getCurrentUserId();
  if (!(await canUserViewNotice(noticeId))) {
    throw new Error("このお知らせはお気に入りにできません");
  }

  const { error } = await supabase
    .from("notice_favorites")
    .upsert(
      { notice_id: noticeId, user_id: userId },
      { onConflict: "notice_id,user_id", ignoreDuplicates: true },
    );

  if (error) throw error;
}

export async function removeNoticeFavorite(noticeId: number): Promise<void> {
  const userId = await getCurrentUserId();
  const { error } = await supabase
    .from("notice_favorites")
    .delete()
    .eq("notice_id", noticeId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function canUserViewNotice(noticeId: number): Promise<boolean> {
  const groupIds = await getViewableGroupIds();
  if (groupIds.length === 0) return false;

  const { data, error } = await supabase
    .from("notices")
    .select("id, groups!inner(archived)")
    .eq("id", noticeId)
    .in("group_id", groupIds)
    .eq("groups.archived", false)
    .maybeSingle();

  if (error) throw error;

  return data !== null;
}
