// グループ作成・フォルダ管理ページのルート（/group/create）。
// レイアウト（Sidebar / Header）は app/(main)/layout.tsx が付与する。
// 本部生のみ利用できるページのため、本部ロールが無い場合はグループ一覧へ戻す。
// ?tab=folders でフォルダ管理タブを初期表示する（サーバー側で判定してハイドレーションのずれを防ぐ）。
import { redirect } from "next/navigation";
import GroupCreateView from "@/components/groupCreate/GroupCreateView";
import type { GroupCreateTab } from "@/components/groupCreate/GroupCreateTabs";
import { hasUserHonbuRole } from "@/lib/repository/profileRepository";

export default async function GroupCreatePage({
  searchParams,
}: PageProps<"/group/create">) {
  const [hasHonbuRole, query] = await Promise.all([
    hasUserHonbuRole(),
    searchParams,
  ]);

  if (!hasHonbuRole) redirect("/group");

  const initialTab: GroupCreateTab =
    query.tab === "folders" ? "folders" : "create";

  return <GroupCreateView initialTab={initialTab} />;
}
