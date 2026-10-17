// お知らせ一覧ページのルート（/notifications）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の NoticeListView を描画するだけにする。
import NoticeListView from "@/components/notifications/NoticeListView";

export default function NotificationsPage() {
  return <NoticeListView />;
}
