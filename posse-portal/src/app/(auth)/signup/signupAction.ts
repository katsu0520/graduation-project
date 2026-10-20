"use server";

import { isEmail, isStrongPassword } from "@/lib/auth";
import { isValidInviteCode } from "@/lib/signupInvite";
import {
  createProfile,
  deleteUser,
  getSignupOptions,
} from "@/lib/repository/profileRepository";
import type { SignupInput } from "@/types/profile";
import { createAuthClient } from "@/lib/supabase/auth";
import {
  addUserToGroups,
  getSignupDefaultGroupIds,
} from "@/lib/repository/groupRepository";

export async function signupAction(
  input: SignupInput,
): Promise<{ error: string } | undefined> {
  const lastName = input.lastName.trim();
  const firstName = input.firstName.trim();
  const email = input.email.trim().toLowerCase();

  if (!isValidInviteCode(input.inviteCode.trim())) {
    return { error: "招待コードが正しくないか、使えなくなっています" };
  }
  if (
    !lastName ||
    !firstName ||
    !isEmail(email) ||
    !isStrongPassword(input.password)
  ) {
    return { error: "入力内容に誤りがあります" };
  }

  try {
    const { periods, classRooms } = await getSignupOptions();
    const period = periods.find(
      (period) => period.periodNumber === input.periodId,
    );
    if (
      !period ||
      !classRooms.some((classRoom) => classRoom.id === input.classRoomId)
    ) {
      return { error: "入力内容に誤りがあります" };
    }

    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
    });

    if (error) {
      if (error.code === "user_already_exists") {
        return {
          error:
            "このメールアドレスは、すでに登録されています。ログインしてください",
        };
      }
      throw error;
    }
    if (!data.user) throw new Error("ユーザーの登録に失敗しました");

    const userId = data.user.id;
    try {
      await createProfile({
        id: userId,
        name: `${lastName} ${firstName}`,
        periodId: period.periodNumber,
        classRoomId: input.classRoomId,
      });
      const groupIds = await getSignupDefaultGroupIds(
        period.term,
        input.classRoomId,
      );
      await addUserToGroups(userId, groupIds);
    } catch (error) {
      await supabase.auth.signOut();
      await deleteUser(userId);
      throw error;
    }
  } catch (error) {
    return {
      error: "登録処理でエラーが発生しました。時間をおいて再度お試しください",
    };
  }
}
