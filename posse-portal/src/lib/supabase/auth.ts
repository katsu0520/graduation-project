import "server-only";
import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Database } from "@/types/database";

export async function createAuthClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      // Cokkieをどう読み書きするのかをsupabaseに伝える。
      cookies: {
        // supabaseが今のログイン状況を知りたいときに呼ぶ。
        getAll() {
          return cookieStore.getAll();
        },
        // supabaseが 新しいトークンを発行保存するため。
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Componentからは書き込めない。更新はproxy.tsで行う。
          }
        },
      },
    },
  );
}

// 今ログインしているユーザーのIDを確実に一つ返す。
export const getCurrentUserId = cache(async (): Promise<string> => {
  const supabase = await createAuthClient();
  // JWT をローカルで検証してユーザーIDを取り出す（sub = ユーザーID）。
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect("/login");

  return userId;
});
