// 現在ログイン中のユーザー情報を取得する。
// 現状はダミーデータ（src/lib/dummy/userData.ts）を参照。
// バックエンド接続時は、ここを Supabase クエリ（profiles × user_roles × class_rooms × periods）に差し替える。

import { currentUser } from "@/lib/dummy/userData";
import type { CurrentUser } from "@/types/user";

export async function getCurrentUser(): Promise<CurrentUser> {
  return currentUser;
}
