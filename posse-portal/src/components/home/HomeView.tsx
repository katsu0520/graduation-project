"use client";

// ホーム画面の全体レイアウト。
// 元HTML（POSSE PORT ホーム）の scroll-area / equal-row / dual-row / col-stack 構成を再現する。
//
// やること／お知らせ／未読のお知らせの各行クリックで詳細モーダルを開く。
// お知らせモーダルはクリック時にserver Actionで詳細を取得して表示し、タスクモーダルの中身は Issue 4 で実装予定。
// 開閉状態は useState で管理し、DOM の直接操作（getElementById / style.display）は使わない。
//
// 構成:
//   scroll-area
//     ├─ Hero
//     ├─ equal-row ( やること | お知らせ )
//     └─ dual-row
//          ├─ 左カラム col-stack ( 未読のお知らせ / 今週のおすすめ )
//          └─ 右カラム col-stack ( グループ / バナー )

import { useState, useTransition } from "react";
import HeroSection from "@/components/home/HeroSection";
import TodoSection from "@/components/home/TodoSection";
import UnreadNoticeSection from "@/components/home/UnreadNoticeSection";
import GroupSection from "@/components/home/GroupSection";
import RecommendationSection from "@/components/home/RecommendationSection";
import HomeBanner from "@/components/home/HomeBanner";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import TaskDetailModal from "@/components/home/TaskDetailModal";
import NoticeSection from "@/components/home/NoticeSection";
import { getNoticeDetailAction } from "@/app/getNoticeDetailAction";
import type { Task } from "@/types/task";
import type { NoticeDetail, NoticeListItem } from "@/types/notice";
import type { GroupListItem } from "@/types/group";

type HomeViewProps = {
  tasks: Task[];
  notices: NoticeListItem[];
  groups: GroupListItem[];
};

function HomeView({ tasks, notices, groups }: HomeViewProps) {
  // 開いているお知らせのid。nullのときは、モーダルを閉じる。
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(null);
  // 取得したお知らせの詳細。取得中・取得失敗時はnull。
  const [noticeDetail, setNoticeDetail] = useState<NoticeDetail | null>(null);
  // 詳細の取得中かどうか。
  const [isNoticeLoading, startNoticeTransition] = useTransition();
  // 開いているタスクのタイトル。null のときはモーダルを閉じる。
  const [openTaskTitle, setOpenTaskTitle] = useState<string | null>(null);

  // お知らせ行クリック: モーダルを開き、詳細をServer Actionで取得する。
  const handleNoticeClickById = (noticeId: number) => {
    setOpenNoticeId(noticeId);
    // 前に開いたお知らせの内容が一瞬見えないように消しておく。
    setNoticeDetail(null);
    startNoticeTransition(async () => {
      const detail = await getNoticeDetailAction(noticeId);
      setNoticeDetail(detail);
    });
  };

  // お知らせモーダルを閉じる。
  const handleNoticeClose = () => {
    setOpenNoticeId(null);
    setNoticeDetail(null);
  };

  // タスク行クリック: id から該当タスクのタイトルを引いてモーダルを開く。
  const handleTaskClickById = (taskId: number) => {
    const task = tasks.find((task) => task.id === taskId);
    if (task) setOpenTaskTitle(task.title);
  };

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* Hero */}
      <HeroSection />

      {/* 元: .equal-row ( grid 1fr 1fr / gap:22px ) */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[22px]">
        {/* やること */}
        <TodoSection tasks={tasks} onTaskClick={handleTaskClickById} />
        {/* お知らせ */}
        {/* TODO:DM機能の実装後、上段はDM（あなたへのお知らせ）に差し替え、このセクションは下段「未読のお知らせ」へ移動 */}
        <NoticeSection
          notices={notices}
          onNoticeClick={handleNoticeClickById}
        />
      </div>

      {/* 元: .dual-row ( grid 2fr 1fr / gap:22px / align-items:start ) */}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-[22px]">
        {/* 左カラム 元: .col-stack ( flex-col / gap:22px / min-w:0 ) */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* 未読のお知らせ */}
          <UnreadNoticeSection
            notices={notices}
            onNoticeClick={handleNoticeClickById}
          />
          {/* 今週のおすすめ */}
          {/* TODO: 選定ロジック・画像の仕様確定後に修正*/}
          <RecommendationSection />
        </div>

        {/* 右カラム 元: .col-stack */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* グループ */}
          <GroupSection groups={groups} />
          {/* バナー */}
          {/* TODO: 画像・遷移先の仕様確定後に修正*/}
          <HomeBanner />
        </div>
      </div>

      {/* お知らせ詳細モーダル（紐づくタスク込みで中身を表示） */}
      <NoticeDetailModal
        isOpen={openNoticeId !== null}
        notice={noticeDetail}
        isLoading={isNoticeLoading}
        onClose={handleNoticeClose}
      />

      {/* タスク詳細モーダル（中身は次 Issue。今は開閉のみ） */}
      <TaskDetailModal
        isOpen={openTaskTitle !== null}
        title={openTaskTitle ?? ""}
        onClose={() => setOpenTaskTitle(null)}
      />
    </div>
  );
}

export default HomeView;
