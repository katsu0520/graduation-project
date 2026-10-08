"use client";

// やること一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 白いボックス(card-section over-hero)、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: テーブル表示（済 / TaskResultsTable）
//   issue3: タブ切り替え・件数表示（済 / TodoTabBar）
//   issue4: 詳細モーダル・操作（行クリックで詳細 / 提出済み操作 + トースト / お知らせ遷移）
//
// 状態（issue4）:
//   taskList    : タスク（提出状態を更新するため state 保持。ダミーに notice を合成済み）
//   currentTab  : 未提出 / すべて
//   openTask    : 開いているタスク（null で閉じる）
//   toastMessage: 一時通知（null で非表示）
//
// 「提出済みにする」で submitted を true に更新 → 一覧へ反映 → モーダルを閉じて toast。
// 「お知らせを見る」は /notifications?id=<noticeId> へ遷移する。
//
// ヘッダー・サイドバーは app/layout.tsx が全ルート共通で付与するため、ここでは本体のみ。

import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHero from "@/components/common/PageHero";
import Toast from "@/components/common/Toast";
import TodoTabBar, { type TodoTabKey } from "@/components/todo/TodoTabBar";
import TaskResultsTable from "@/components/todo/TaskResultsTable";
import TodoListDetailModal from "@/components/todo/TodoListDetailModal";
import { tasks } from "@/lib/dummy/taskData";
import { notices } from "@/lib/dummy/noticeData";
import type { TaskWithNotice } from "@/types/task";
import type { Notice } from "@/types/notice";

// タスクに紐づくお知らせを合成する。紐づくお知らせが無いタスクは一覧から除外する。
function buildTasksWithNotice(): TaskWithNotice[] {
  const noticeById = new Map<number, Notice>(notices.map((n) => [n.id, n]));
  return tasks.flatMap((task) => {
    const notice = noticeById.get(task.noticeId);
    return notice ? [{ ...task, notice }] : [];
  });
}

function TodoListView() {
  const router = useRouter();

  // 提出状態を更新するため state で保持する。
  const [taskList, setTaskList] = useState<TaskWithNotice[]>(
    buildTasksWithNotice,
  );
  const [currentTab, setCurrentTab] = useState<TodoTabKey>("not-submitted");
  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // タブのピル件数。
  const notSubmittedCount = taskList.filter((t) => !t.submitted).length;
  const allCount = taskList.length;

  // 現在タブの表示対象。
  const visibleTasks =
    currentTab === "all" ? taskList : taskList.filter((t) => !t.submitted);

  const title = currentTab === "all" ? "すべてのタスク" : "未提出タスク";
  const total = visibleTasks.length;

  const openTask = taskList.find((t) => t.id === openTaskId) ?? null;

  // 行クリック: 詳細モーダルを開く。
  const handleOpen = (taskId: number) => setOpenTaskId(taskId);

  // 「提出済みにする」: 対象を submitted=true に更新 → 閉じる → toast。
  const handleSubmit = (taskId: number) => {
    setTaskList((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, submitted: true } : t)),
    );
    setOpenTaskId(null);
    setToastMessage("提出済みにしました");
  };

  // 「お知らせを見る」: 紐づくお知らせのページへ遷移する。
  const handleViewNotice = (noticeId: number) => {
    router.push(`/notifications?id=${noticeId}`);
  };

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <PageHero
        title="やること一覧"
        description="未提出のタスクと、これまでのタスクをまとめて確認できます。"
      />

      {/* 白いボックス（元: .card-section.over-hero） */}
      <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
        {/* タブ（未提出 / すべて） */}
        <TodoTabBar
          activeTab={currentTab}
          notSubmittedCount={notSubmittedCount}
          allCount={allCount}
          onChange={setCurrentTab}
        />

        {/* 結果ヘッダー（元: .results-header / margin-top:10px / 左にタイトル + 件数） */}
        <div className="mt-[10px] flex w-full items-center justify-between">
          <div className="flex items-baseline gap-[8px]">
            <span className="text-[17px] font-bold">{title}</span>
            <span className="text-muted text-[14px]">
              {total} 件が該当しました
            </span>
          </div>
        </div>

        {/* テーブル（行クリックで詳細モーダル） */}
        <TaskResultsTable tasks={visibleTasks} onOpen={handleOpen} />

        {/* 表示範囲（元: .pagination-row / .pagination-count。ページングは無く全件表示） */}
        <div className="flex w-full items-center justify-between pt-[4px]">
          <span className="text-muted text-[13.5px]">
            {total > 0 ? `1 - ${total} 件目を表示中 (全 ${total} 件)` : "0 件"}
          </span>
        </div>
      </section>

      {/* やること詳細モーダル */}
      <TodoListDetailModal
        todo={openTask}
        isOpen={openTask !== null}
        onClose={() => setOpenTaskId(null)}
        onSubmit={handleSubmit}
        onViewNotice={handleViewNotice}
      />

      {/* 提出完了などの一時通知（元HTML .toast / showToast） */}
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}

export default TodoListView;
