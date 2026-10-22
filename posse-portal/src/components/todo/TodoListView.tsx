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
// 「お知らせを見る」は /group/<groupId>?notice=<noticeId> へ遷移し、グループ詳細のお知らせ欄で開く。
//
// ヘッダー・サイドバーは app/layout.tsx が全ルート共通で付与するため、ここでは本体のみ。

import { useState, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import PageHero from "@/components/common/PageHero";
import Toast from "@/components/common/Toast";
import TodoListDetailModal from "@/components/todo/TodoListDetailModal";
import TodoTabBar, { type TodoTabKey } from "@/components/todo/TodoTabBar";
import TaskResultsTable from "@/components/todo/TaskResultsTable";
import NoticePagination from "@/components/notices/NoticePagination";
import { submitTaskAction } from "@/app/submitTaskAction";
import type { Todo } from "@/types/task";

type TodoListViewProps = {
  todos: Todo[];
};

// 1ページあたりの表示件数（お知らせ一覧の PAGE_SIZE と揃える）。
const PAGE_SIZE = 10;

function TodoListView({ todos }: TodoListViewProps) {
  const [currentTab, setCurrentTab] = useState<TodoTabKey>("not-submitted");
  const router = useRouter();
  // 開いているやることのid。nullのときは、モーダルを閉じる。
  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  // 現在ページ（1 始まり）。
  const [page, setPage] = useState(1);
  // 提出処理中かどうか。
  const [isSubmitting, startSubmitTransition] = useTransition();
  // toastメッセージ。nullのときは非表示。
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // タブのピル件数。
  const notSubmittedCount = todos.filter((todo) => !todo.submitted).length;
  const allCount = todos.length;

  // 現在タブの表示対象。
  const visibleTasks =
    currentTab === "all" ? todos : todos.filter((todo) => !todo.submitted);

  const title = currentTab === "all" ? "すべてのタスク" : "未提出タスク";
  const total = visibleTasks.length;

  // ページ範囲外に出た場合は末尾ページへ丸めてから対象をスライスする。
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pagedTasks = visibleTasks.slice(startIndex, startIndex + PAGE_SIZE);

  const openTask = todos.find((todo) => todo.id === openTaskId) ?? null;

  // タブ切り替え時は 1 ページ目へ戻す（元SP applyFilters の page=1 と同じ意図）。
  const handleTabChange = (tab: TodoTabKey) => {
    setCurrentTab(tab);
    setPage(1);
  };

  // 行クリック: 詳細モーダルを開く。
  const handleOpen = (taskId: number) => setOpenTaskId(taskId);
  // 「提出済みにする」: 対象を submitted=true に更新 → 閉じる → toast。
  const handleSubmit = (todoId: number) => {
    startSubmitTransition(async () => {
      const result = await submitTaskAction(todoId);
      if (result?.error) {
        setToastMessage(result.error);
        return;
      }
      setOpenTaskId(null);
      setToastMessage("提出済みにしました");
    });
  };
  // 「お知らせを見る」: 紐づくお知らせのページへ遷移する。
  const handleViewNotice = (noticeId: number, groupId: number) => {
    router.push(`/group/${groupId}?notice=${noticeId}`);
  };

  const handleToastDismiss = useCallback(() => setToastMessage(null), []);

  return (
    // 元PC: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px )
    // SP  : 元SP .page ( flex-col / gap:10px / padding:10px 12px / max-w:560px / 中央 )
    //       ※ 下部タブバー分の余白は (main)/layout.tsx が付与するためここでは持たない。
    <div className="mx-auto flex min-w-0 max-w-[560px] flex-col gap-[10px] overflow-x-hidden px-[12px] pt-[10px] pb-0 lg:mx-0 lg:max-w-none lg:gap-[22px] lg:px-[32px] lg:pt-[22px] lg:pb-[40px]">
      {/* ===== SP（lg 未満）: ヒーロー（元SP HTML .phero） ===== */}
      <section
        className="relative overflow-hidden rounded-[16px] px-[16px] py-[14px] text-white lg:hidden"
        style={{
          background:
            "linear-gradient(120deg,#58B8E8 0%,#8DDBEA 40%,#B9C8F2 75%,#F4B7A5 100%)",
        }}
      >
        <h1 className="relative z-[1] text-[18px] font-extrabold [text-shadow:0_1px_10px_rgba(23,59,99,0.22)]">
          やること一覧
        </h1>
        <p className="relative z-[1] mt-[2px] text-[12px] leading-[1.6] opacity-95">
          未提出のタスクと、これまでのタスクをまとめて確認できます。
        </p>
      </section>

      {/* ===== PC（lg 以上）: ヒーロー（マスク背景つき PageHero） ===== */}
      <div className="hidden lg:block">
        <PageHero
          title="やること一覧"
          description="未提出のタスクと、これまでのタスクをまとめて確認できます。"
        />
      </div>

      {/* タブ（SP: セグメント / PC: 下線）。コンポーネント側で出し分け。 */}
      <div className="lg:hidden">
        <TodoTabBar
          activeTab={currentTab}
          notSubmittedCount={notSubmittedCount}
          allCount={allCount}
          onChange={handleTabChange}
        />
      </div>

      {/* 結果ボックス。
          SP : 元SP .card（白 / 角丸16 / shadow-sky / padding:4px 18px） +
               results-header + 行リスト + pagination-count。
          PC : 元 .card-section.over-hero（タブを内包して従来表示）。 */}
      <section className="border-border relative z-[1] flex min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white px-[18px] py-[4px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] lg:gap-[16px] lg:bg-white/90 lg:p-[22px] lg:backdrop-blur-[8px]">
        {/* PC のみ: タブをカード内に表示（SP は上のセグメントを使う） */}
        <div className="hidden lg:block">
          <TodoTabBar
            activeTab={currentTab}
            notSubmittedCount={notSubmittedCount}
            allCount={allCount}
            onChange={handleTabChange}
          />
        </div>

        {/* 結果ヘッダー（元: .results-header）。SP は 15px / 件数は右に小さく。 */}
        <div className="flex min-h-[44px] w-full flex-wrap items-center gap-[8px] lg:mt-[10px] lg:justify-between">
          <span className="text-[15px] font-bold lg:text-[17px]">{title}</span>
          <span className="text-muted text-[12px] font-semibold lg:text-[14px]">
            {total} 件
            <span className="hidden lg:inline">が該当しました</span>
          </span>
        </div>

        {/* テーブル / カード行（コンポーネント側で SP/PC を出し分け。現在ページ分のみ） */}
        <TaskResultsTable todos={pagedTasks} onOpen={handleOpen} />

        {/* ページネーション（お知らせ一覧と共通の NoticePagination を再利用）。
            「X - Y 件目を表示中 (全 N 件)」＋ ‹ 1 2 … ›。1ページのみなら件数のみ表示。 */}
        <NoticePagination
          currentPage={safePage}
          totalItems={total}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>

      {/* やること詳細モーダル */}
      <TodoListDetailModal
        todo={openTask}
        isOpen={openTask !== null}
        onClose={() => setOpenTaskId(null)}
        onSubmit={handleSubmit}
        onViewNotice={handleViewNotice}
        isSubmitting={isSubmitting}
      />

      {/* 提出完了などの一時通知（元HTML .toast / showToast） */}
      <Toast message={toastMessage} onDismiss={handleToastDismiss} />
    </div>
  );
}

export default TodoListView;
