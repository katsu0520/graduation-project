// グループ一覧ページのルート（/group）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の GroupListPage を描画するだけにする。
import GroupListView from "@/components/group/GroupListView";
import { getMyGroupCards } from "@/lib/repository/groupRepository";
import { hasUserHonbuRole } from "@/lib/repository/profileRepository";

export default async function GroupPage() {
  const [hasHonbuRole, myGroups, myArchivedGroups] = await Promise.all([
    hasUserHonbuRole(),
    getMyGroupCards(false),
    getMyGroupCards(true),
  ]);
  return (
    <GroupListView
      hasHonbuRole={hasHonbuRole}
      myGroups={myGroups}
      myArchivedGroups={myArchivedGroups}
    />
  );
}
