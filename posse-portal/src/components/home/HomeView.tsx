// ホーム画面の全体レイアウト。
// 元HTML（POSSE PORT ホーム）の scroll-area / equal-row / dual-row / col-stack 構成を再現する。
// 各セクションの中身は後続 Issue で差し替える前提のプレースホルダ。
//
// 構成:
//   scroll-area
//     ├─ Hero
//     ├─ equal-row ( やること | お知らせ )
//     └─ dual-row
//          ├─ 左カラム col-stack ( 未読のお知らせ / 今週のおすすめ )
//          └─ 右カラム col-stack ( グループ / バナー )

import type { ReactNode } from "react";
import HeroSection from "@/components/home/HeroSection";
import TodoSection from "@/components/home/TodoSection";
import UnreadNoticeSection from "@/components/home/UnreadNoticeSection";
import GroupSection from "@/components/home/GroupSection";
import RecommendationSection from "@/components/home/RecommendationSection";
import NoticeSection from "@/components/home/NoticeSection";
import type { Task } from "@/types/task";
import type { NoticeListItem } from "@/types/notice";
import type { GroupListItem } from "@/types/group";

type HomeViewProps = {
  tasks: Task[];
  notices: NoticeListItem[];
  groups: GroupListItem[];
};

// レイアウト確認用の仮枠。後続 Issue で各セクションのコンポーネントに差し替える。
function PlaceholderSection({ children }: { children: ReactNode }) {
  return (
    <section className="border-border flex min-w-0 flex-col gap-4 overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {children}
    </section>
  );
}

function HomeView({ tasks, notices, groups }: HomeViewProps) {
  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* Hero */}
      <HeroSection />

      {/* 元: .equal-row ( grid 1fr 1fr / gap:22px ) */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[22px]">
        {/* やること */}
        <TodoSection tasks={tasks} />
        {/* お知らせ */}
        {/* TODO:DM機能の実装後、上段はDM（あなたへのお知らせ）に差し替え、このセクションは下段「未読のお知らせ」へ移動 */}
        <NoticeSection notices={notices} />
      </div>

      {/* 元: .dual-row ( grid 2fr 1fr / gap:22px / align-items:start ) */}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-[22px]">
        {/* 左カラム 元: .col-stack ( flex-col / gap:22px / min-w:0 ) */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* 未読のお知らせ */}
          <UnreadNoticeSection notices={notices} />
          {/* 今週のおすすめ */}
          <RecommendationSection />
        </div>

        {/* 右カラム 元: .col-stack */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* グループ */}
          <GroupSection groups={groups} />
          {/* 後続 Issue: バナー */}
          <PlaceholderSection>バナー</PlaceholderSection>
        </div>
      </div>
    </div>
  );
}

export default HomeView;
