"use client";

// やること一覧画面の全体レイアウト。
// 元HTML の .scroll-area 配下: page-hero → 白いボックス(card-section over-hero)、を再現する。
//
//   issue1: 全体レイアウト（済）
//   issue2: テーブル表示（TaskResultsTable で グループ/タスク名/ステータス/提出期限 を表示）
//   issue3: タブ切り替え・件数表示
//   issue4: 詳細モーダル・操作
//
// 余白・角丸・影・配色は元HTML の値をそのまま使う。
// ヘッダー・サイドバーは app/layout.tsx が全ルート共通で付与するため、ここでは本体のみ。

import PageHero from "@/components/common/PageHero";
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
  const tasksWithNotice = buildTasksWithNotice();

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <PageHero
        title="やること一覧"
        description="未提出のタスクと、これまでのタスクをまとめて確認できます。"
      />

      {/* 白いボックス（元: .card-section.over-hero）
          タブ・結果ヘッダー・件数は issue3、行クリックのモーダルは issue4 で接続する。 */}
      <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
        <TaskResultsTable tasks={tasksWithNotice} />
      </section>
    </div>
  );
}

export default TodoListView;
