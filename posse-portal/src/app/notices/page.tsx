// お知らせ一覧ページのルート（/notices）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の NoticeListView を描画するだけにする。
import NoticeListView from "@/components/notifications/NoticeListView";
import { getGroups } from "@/lib/repository/groupRepository";

export default async function NotificationsPage() {
  const groups = await getGroups();

  return <NoticeListView groups={groups} />;
}
