// 情報発信（お知らせ作成・広告バナー）ページのルート（/outbox）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の OutboxPage を描画するだけにする。
import OutboxView from "@/components/outbox/OutboxView";

export default async function OutboxPage() {
  return <OutboxView />;
}
