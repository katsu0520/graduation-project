// 情報発信（お知らせ作成・広告バナー）ページのルート（/outbox）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の OutboxPage を描画するだけにする。
import OutboxPage from "@/components/outbox/OutboxPage";

export default function OutboxRoute() {
  return <OutboxPage />;
}
