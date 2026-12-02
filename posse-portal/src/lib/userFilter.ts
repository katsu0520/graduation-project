// ユーザー一覧の絞り込み（元HTML filtered()）。U4 で詳細条件を同じ関数に追加する。
import type { ManagedUser } from "@/types/userManagement";

// 名前・読み仮名・メールアドレスのいずれかにキーワードが部分一致するか（大文字小文字は区別しない）。
export function matchesKeyword(user: ManagedUser, keyword: string): boolean {
  const kw = keyword.trim().toLowerCase();
  if (kw === "") return true;
  return (
    user.name.toLowerCase().includes(kw) ||
    user.kana.toLowerCase().includes(kw) ||
    user.email.toLowerCase().includes(kw)
  );
}

export function filterUsers(
  users: ManagedUser[],
  keyword: string,
): ManagedUser[] {
  return users.filter((user) => matchesKeyword(user, keyword));
}
