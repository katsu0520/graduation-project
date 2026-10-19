// 情報発信（お知らせ作成・広告バナー）ページのルート（/outbox）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の OutboxPage を描画するだけにする。
import OutboxView from "@/components/outbox/OutboxView";
import {
  getHeaderProfile,
  getMemberCandidates,
  getSenderRoles,
} from "@/lib/repository/profileRepository";
import { getOutboxGroups } from "@/lib/repository/groupRepository";
import { getCurrentUserId } from "@/lib/supabase/auth";

export default async function OutboxPage() {
  const [profile, senderRoles, outboxGroups, members, currentUserId] =
    await Promise.all([
      getHeaderProfile(),
      getSenderRoles(),
      getOutboxGroups(),
      getMemberCandidates(),
      getCurrentUserId(),
    ]);
  return (
    <OutboxView
      userName={profile.name}
      senderRoles={senderRoles}
      outboxGroups={outboxGroups}
      members={members}
      currentUserId={currentUserId}
    />
  );
}
