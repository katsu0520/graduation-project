"use server";

import { redirect } from "next/navigation";
import { createGroup } from "@/lib/repository/groupRepository";
import { parseNoticeForm } from "@/lib/validation/noticeForm";
import type { CreateGroupInput, GroupMemberInput } from "@/types/group";

export async function createGroupAction(
  _prevState: { error: string } | undefined,
  formData: FormData,
): Promise<{ error: string } | undefined> {
  const name = String(formData.get("name") ?? "");
  const description = String(formData.get("description") ?? "");
  const hashtag = String(formData.get("hashtag") ?? "");
  const members = parseMembers(formData.get("members"));
  const withNotice = formData.get("withNotice") === "on";

  if (name === "") return { error: "グループ名を入力してください" };
  if (description === "") return { error: "概要を入力してください" };
  if (hashtag === "") return { error: "ハッシュタグを入力してください" };
  if (members === null)
    return { error: "メンバーの選択内容が正しくありません" };

  let notice: CreateGroupInput["notice"] = null;

  if (withNotice) {
    const result = parseNoticeForm(formData);
    if ("error" in result) return result;
    notice = result.notice;
  }

  try {
    await createGroup({ name, description, hashtag, members, notice });
  } catch {
    return { error: "グループの作成に失敗しました" };
  }

  // redirectは内部で例外を投げるため、try/catchの外で呼ぶ
  // TODO: グループ一覧画面の作成後にURLを差し替え
  redirect("/groups");
}

function parseMembers(
  rawMembers: FormDataEntryValue | null,
): GroupMemberInput[] | null {
  if (!rawMembers) return [];

  let members: GroupMemberInput[];
  try {
    members = JSON.parse(String(rawMembers));
  } catch {
    return null;
  }

  if (!Array.isArray(members)) return null;

  const isValid = members.every(
    (member) =>
      typeof member.userId === "string" && typeof member.canPost === "boolean",
  );

  return isValid ? members : null;
}
