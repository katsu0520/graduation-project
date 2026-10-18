"use client";

// 情報発信（お知らせ作成）ページの全体レイアウト（元HTML の .scroll-area 配下 + .page-root/.page-tabs）。
// 構成（元HTML）: page-hero → .page-root（.seg.page-tabs → #notice-root → #banner-root[hidden]）。
//
// 実装の進め方（Issue 対応）:
//   N1: ページ構成とタブ作成（ヒーロー・タブ・両側の空カード枠。タブで画面とタイトル切替）← いまここ
//   N2〜N5: お知らせ作成タブの中身（届け先・内容・追加設定・発信/クリア）
//   N6〜N7: 広告バナータブの中身（作成フォーム・一覧と削除）
//
// 状態（N1 時点）:
//   tab : 現在のタブ（notice / banner）。元HTML setPageTab 相当。
//
// タブ切替で、ヒーローのタイトル・説明文（元HTML HERO）と、表示する画面（notice-root / banner-root）、
// ブラウザのタイトル（document.title）、URL のクエリ（?tab=banner）を切り替える。

import { useEffect, useState } from "react";
import PageHero from "@/components/common/PageHero";
import OutboxTabs, { type OutboxTab } from "@/components/outbox/OutboxTabs";
import OutboxNoticeForm from "@/components/outbox/OutboxNoticeForm";
import type { OutboxGroups, SenderRole } from "@/types/outbox";
import type { MemberCandidate } from "@/types/profile";

type OutboxViewProps = {
  userName: string;
  senderRoles: SenderRole[];
  outboxGroups: OutboxGroups;
  members: MemberCandidate[];
};

// ヒーローのタイトル・説明文（元HTML HERO）。キーはタブ名。
const HERO: Record<OutboxTab, { title: string; description: string }> = {
  notice: {
    title: "お知らせ作成",
    description: "グループのみんなや、特定の人にお知らせを届けます。",
  },
  banner: {
    title: "広告バナー",
    description: "ホーム画面に表示するバナーを作成・管理します。",
  },
};

function OutboxView({
  userName,
  senderRoles,
  outboxGroups,
  members,
}: OutboxViewProps) {
  // 現在のタブ（元HTML state 相当の setPageTab(t)）。
  // 初期値は URL のクエリから決める（元HTML 末尾の ?tab=banner 初期化）。
  // SSR では window が無いため notice 固定。クライアント初回描画で URL を読む。
  const [tab, setTab] = useState<OutboxTab>(() => {
    if (typeof window === "undefined") return "notice";
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") === "banner" ? "banner" : "notice";
  });

  // タブに応じてブラウザのタイトルと URL クエリを同期（元HTML setPageTab の document.title / history.replaceState）。
  useEffect(() => {
    document.title = "POSSE PORT - " + HERO[tab].title;
    try {
      const url = tab === "banner" ? "?tab=banner" : window.location.pathname;
      window.history.replaceState(null, "", url);
    } catch {
      // history が使えない環境では何もしない。
    }
  }, [tab]);

  const hero = HERO[tab];

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー（タブ連動でタイトル・説明文が切り替わる） */}
      <PageHero title={hero.title} description={hero.description} />

      {/* 元: .page-root（タブ + 2つの画面を束ねる外枠） */}
      <div className="flex flex-col gap-[22px]">
        <OutboxTabs activeTab={tab} onChange={setTab} />

        {/* 元: #notice-root（お知らせ作成タブ）。N2 で届け先カードを実装。内容・追加設定・発信は N4/N5。 */}
        {tab === "notice" && (
          <div className="flex flex-col gap-[22px]">
            <OutboxNoticeForm
              userName={userName}
              senderRoles={senderRoles}
              outboxGroups={outboxGroups}
              members={members}
            />
          </div>
        )}

        {/* 元: #banner-root（広告バナータブ。中身は N6〜N7 で詰める空カード枠） */}
        {tab === "banner" && (
          <div className="flex flex-col gap-[22px]">
            {/* 元: .card-section.over-hero */}
            <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
              <p className="text-muted text-[13.5px]">
                広告バナーの作成・一覧はこの先の Issue（N6〜N7）で追加します。
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutboxView;
