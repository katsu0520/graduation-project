// グループ一覧ページのルート（/group）。
// レイアウト（Sidebar / Header）は app/(main)/layout.tsx が (main) グループ共通で付与するため、
// ここでは本体の GroupListPage を描画するだけにする。
import GroupListPage from "@/components/groupList/GroupListPage";

export default function GroupPage() {
  return <GroupListPage />;
}
