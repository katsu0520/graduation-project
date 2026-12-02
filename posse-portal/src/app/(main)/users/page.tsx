// ユーザー管理ページのルート（/users）。本部ロールのみ閲覧可。
// レイアウト（Sidebar / Header）は (main)/layout.tsx が共通で付与する。
import { redirect } from "next/navigation";
import UserManagementView from "@/components/users/UserManagementView";
import { getHeaderProfile } from "@/lib/repository/profileRepository";
import { HONBU_ROLE_NAME } from "@/lib/constants";

export default async function UsersPage() {
  const profile = await getHeaderProfile();
  if (!profile.roleNames.includes(HONBU_ROLE_NAME)) {
    redirect("/");
  }
  return <UserManagementView />;
}
