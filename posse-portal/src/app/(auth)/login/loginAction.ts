"use server";
import { redirect } from "next/navigation";
import { isEmail } from "@/lib/auth";
import { createAuthClient } from "@/lib/supabase/auth";

export async function loginAction(
  email: string,
  password: string,
): Promise<{ error: string } | undefined> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isEmail(normalizedEmail) || !password) {
    return { error: "メールアドレスまたはパスワードが正しくありません" };
  }

  try {
    const supabase = await createAuthClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) {
      return { error: "メールアドレスまたはパスワードが正しくありません" };
    }
  } catch {
    return {
      error:
        "ログイン処理でエラーが発生しました。時間をおいて再度お試しください",
    };
  }

  redirect("/");
}
