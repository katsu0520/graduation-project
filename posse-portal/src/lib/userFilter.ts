// ユーザー一覧の絞り込み（元HTML filtered()）。
import type {
  ManagedUser,
  UserFilterCriteria,
  UserRoleFilter,
} from "@/types/userManagement";

// 詳細条件の選択肢（元HTML の f-posse / PHASE_ORDER）。U5 の並べ替えでも順序として使う。
export const POSSE_OPTIONS = ["①", "②", "③"];
export const PHASE_OPTIONS = [
  "phase1",
  "phase2",
  "phase3",
  "phase4",
  "結束5,6",
  "結束7,8",
];
export const ROLE_FILTER_OPTIONS: { value: UserRoleFilter; label: string }[] = [
  { value: "hq", label: "本部" },
  { value: "sabari", label: "サバリ" },
  { value: "member", label: "メンバー" },
];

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

function matchesRole(user: ManagedUser, role: UserRoleFilter): boolean {
  return role === "member"
    ? user.roles.length === 0
    : user.roles.includes(role);
}

export function filterUsers(
  users: ManagedUser[],
  criteria: UserFilterCriteria,
): ManagedUser[] {
  const { keyword, posses, phases, roles } = criteria;
  return users.filter((user) => {
    if (!matchesKeyword(user, keyword)) return false;
    if (
      posses.length > 0 &&
      (user.posse === null || !posses.includes(user.posse))
    )
      return false;
    if (
      phases.length > 0 &&
      (user.phase === null || !phases.includes(user.phase))
    )
      return false;
    if (roles.length > 0 && !roles.some((role) => matchesRole(user, role)))
      return false;
    return true;
  });
}
