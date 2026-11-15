// グループ作成・フォルダ管理ページのルート（/group/create）。
// レイアウト（Sidebar / Header）は app/(main)/layout.tsx が付与する。
// 本部生のみ利用できるページのため、本部ロールが無い場合はグループ一覧へ戻す。
// ?tab=folders でフォルダ管理タブを初期表示する（サーバー側で判定してハイドレーションのずれを防ぐ）。
import { redirect } from "next/navigation";
import GroupCreateView from "@/components/groupCreate/GroupCreateView";
import type { GroupCreateTab } from "@/components/groupCreate/GroupCreateTabs";
import { getFolders } from "@/lib/repository/groupRepository";
import {
  getMemberCandidates,
  hasUserHonbuRole,
} from "@/lib/repository/profileRepository";

export default async function GroupCreatePage({
  searchParams,
}: PageProps<"/group/create">) {
  const [hasHonbuRole, query] = await Promise.all([
    hasUserHonbuRole(),
    searchParams,
  ]);

  if (!hasHonbuRole) redirect("/group");

  const [folders, candidates] = await Promise.all([
    getFolders(),
    getMemberCandidates(),
  ]);

  const initialTab: GroupCreateTab =
    query.tab === "folders" ? "folders" : "create";
  // 今日の日付（日本時間・YYYY-MM-DD）。sv-SE ロケールは YYYY-MM-DD 形式で出力される。
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo",
  }).format(new Date());

  return (
    <GroupCreateView
      initialTab={initialTab}
      today={today}
      folders={folders}
      candidates={candidates}
    />
  );
}
