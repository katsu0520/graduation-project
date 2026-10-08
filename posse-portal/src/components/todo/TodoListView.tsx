"use client";

// やること一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 白いボックス(card-section over-hero)、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: テーブル表示（済 / TaskResultsTable）
//   issue3: タブ切り替え・件数表示（タブ / 見出し / 件数 / 表示範囲 / 0件）
//   issue4: 詳細モーダル・操作
//
// タブ:
//   未提出タスク : submitted === false のみ
//   すべてのタスク: 全件
// 件数:
//   タブのピル    = 未提出件数 / 全件数
//   結果ヘッダー   = 現在タブの該当件数「N 件が該当しました」
//   ページ範囲    = 「1 - N 件目を表示中 (全 N 件)」（ページングは無く全件表示）
//
// ヘッダー・サイドバーは app/layout.tsx が全ルート共通で付与するため、ここでは本体のみ。

import { useState } from "react";
import PageHero from "@/components/common/PageHero";
import TodoTabBar, { type TodoTabKey } from "@/components/todo/TodoTabBar";
import TaskResultsTable from "@/components/todo/TaskResultsTable";
import { tasks } from "@/lib/dummy/taskData";
import { notices } from "@/lib/dummy/noticeData";
import type { TaskWithNotice } from "@/types/task";
import type { Notice } from "@/types/notice";

// タスクに紐づくお知らせを合成する（グループ名・発信者などの表示に使う）。
// 紐づくお知らせが見つからないタスクは一覧から除外する。
function buildTasksWithNotice(): TaskWithNotice[] {
  const noticeById = new Map<number, Notice>(notices.map((n) => [n.id, n]));
  return tasks.flatMap((task) => {
    const notice = noticeById.get(task.noticeId);
    return notice ? [{ ...task, notice }] : [];
  });
}

function TodoListView() {
  const [currentTab, setCurrentTab] = useState<TodoTabKey>("not-submitted");

  const tasksWithNotice = buildTasksWithNotice();

  // タブのピル件数。
  const notSubmittedCount = tasksWithNotice.filter((t) => !t.submitted).length;
  const allCount = tasksWithNotice.length;

  // 現在タブの表示対象。
  const visibleTasks =
    currentTab === "all"
      ? tasksWithNotice
      : tasksWithNotice.filter((t) => !t.submitted);

  const title = currentTab === "all" ? "すべてのタスク" : "未提出タスク";
  const total = visibleTasks.length;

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

        {/* テーブル（行クリックのモーダルは issue4 で接続） */}
        <TaskResultsTable tasks={visibleTasks} />

        {/* 表示範囲（元: .pagination-row / .pagination-count。ページングは無く全件表示） */}
        <div className="flex w-full items-center justify-between pt-[4px]">
          <span className="text-muted text-[13.5px]">
            {total > 0
              ? `1 - ${total} 件目を表示中 (全 ${total} 件)`
              : "0 件"}
          </span>
        </div>
      </section>
    </div>
  );
}

export default TodoListView;
