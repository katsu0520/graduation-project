// グループ一覧ページのルート（/group）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の GroupListPage を描画するだけにする。
import GroupListView from "@/components/group/GroupListView";
import { hasUserHonbuRole } from "@/lib/repository/profileRepository";

export default async function GroupPage() {
  const hasHonbuRole = await hasUserHonbuRole();
  return <GroupListView hasHonbuRole={hasHonbuRole} />;
}
