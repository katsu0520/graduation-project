"use client";

// ホーム画面の全体レイアウト。
// 元HTML（POSSE PORT ホーム）の scroll-area / equal-row / dual-row / col-stack 構成を再現する。
//
// やること／あなたへのお知らせ／未読のお知らせの各行クリックで詳細モーダルを開く。
// お知らせモーダル・やること（todo）モーダルともに中身込みで表示する。
// やることモーダルの「提出済みにする」は、該当タスクの submitted を true に更新して
// 一覧（件数・リスト）へ反映し、モーダルを閉じて toast を出す（元HTML markTaskSubmitted）。
// 開閉状態・提出状態・toast は useState で管理し、DOM の直接操作は使わない。
//
// 構成:
//   scroll-area
//     ├─ Hero
//     ├─ equal-row ( やること | あなたへのお知らせ )
//     └─ dual-row
//          ├─ 左カラム col-stack ( 未読のお知らせ / 今週のおすすめ )
//          └─ 右カラム col-stack ( グループ / バナー )

import { useState } from "react";
import HeroSection from "@/components/home/HeroSection";
import TodoSection from "@/components/home/TodoSection";
import MentionSection from "@/components/home/MentionSection";
import UnreadNoticeSection from "@/components/home/UnreadNoticeSection";
import GroupSection from "@/components/home/GroupSection";
import RecommendationSection from "@/components/home/RecommendationSection";
import HomeBanner from "@/components/home/HomeBanner";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import TodoDetailModal from "@/components/home/TodoDetailModal";
import Toast from "@/components/common/Toast";
import { tasks as initialTasks } from "@/lib/dummy/taskData";
import { notices } from "@/lib/dummy/noticeData";
import type { NoticeWithTask } from "@/types/notice";
import type { Task, TaskWithNotice } from "@/types/task";

function HomeView() {
  // やること（提出状態を更新するため state で保持する）。
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  // 開いているお知らせ（紐づくタスク込み）。null のときはモーダルを閉じる。
  const [openNotice, setOpenNotice] = useState<NoticeWithTask | null>(null);
  // 開いているやること（紐づくお知らせ込み）。null のときはモーダルを閉じる。
  const [openTodo, setOpenTodo] = useState<TaskWithNotice | null>(null);
  // toast メッセージ。null のときは非表示。
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // お知らせ行クリック: id から該当お知らせを探し、紐づくタスクを合成して開く。
  const handleNoticeClickById = (noticeId: number) => {
    const notice = notices.find((n) => n.id === noticeId);
    if (!notice) return;
    const task = tasks.find((t) => t.id === notice.taskId) ?? null;
    setOpenNotice({ ...notice, task });
  };

  // やること行クリック: id から該当タスクと紐づくお知らせを合成して開く。
  const handleTaskClickById = (taskId: number) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const notice = notices.find((n) => n.id === task.noticeId);
    if (!notice) return;
    setOpenTodo({ ...task, notice });
  };

  // 「提出済みにする」: 該当タスクを submitted=true に更新し、モーダルを閉じて toast を出す。
  const handleTodoSubmit = (taskId: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, submitted: true } : t)),
    );
    setOpenTodo(null);
    setToastMessage("提出済みにしました");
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
        {/* あなたへのお知らせ */}
        <MentionSection notices={notices} onNoticeClick={handleNoticeClickById} />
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
          <RecommendationSection />
        </div>

        {/* 右カラム 元: .col-stack */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* グループ */}
          <GroupSection />
          {/* バナー */}
          <HomeBanner imageSrc="/banner.png" />
        </div>
      </div>

      {/* お知らせ詳細モーダル（紐づくタスク込みで中身を表示） */}
      <NoticeDetailModal
        notice={openNotice}
        isOpen={openNotice !== null}
        onClose={() => setOpenNotice(null)}
      />

      {/* やること詳細モーダル（中身込み。提出で submitted を更新して閉じ、toast を出す） */}
      <TodoDetailModal
        todo={openTodo}
        isOpen={openTodo !== null}
        onClose={() => setOpenTodo(null)}
        onSubmit={handleTodoSubmit}
      />

      {/* 提出完了などの一時通知（元HTML .toast / showToast） */}
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}

export default HomeView;
