// グループ一覧ページのルート（/group）。
// レイアウト（Sidebar / Header）は app/(main)/layout.tsx が (main) グループ共通で付与するため、
// ここでは本体の GroupListPage を描画するだけにする。
import GroupListView from "@/components/group/GroupListView";
import {
  getMyGroupCards,
  getAllGroupCards,
  getFolders,
} from "@/lib/repository/groupRepository";
import { hasUserHonbuRole } from "@/lib/repository/profileRepository";

export default async function GroupPage() {
  const [hasHonbuRole, myGroups, myArchivedGroups, folders] = await Promise.all(
    [
      hasUserHonbuRole(),
      getMyGroupCards(false),
      getMyGroupCards(true),
      getFolders(),
    ],
  );

  const [allGroups, allArchivedGroups] = hasHonbuRole
    ? await Promise.all([getAllGroupCards(false), getAllGroupCards(true)])
    : [[], []];

  return (
    <GroupListView
      hasHonbuRole={hasHonbuRole}
      myGroups={myGroups}
      myArchivedGroups={myArchivedGroups}
      allGroups={allGroups}
      allArchivedGroups={allArchivedGroups}
      folders={folders}
    />
  );
}
