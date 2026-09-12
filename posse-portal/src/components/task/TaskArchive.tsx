"use client";

// タスク一覧の統合コンポーネント。タブ状態・ページ状態を保持し、
// フィルタ → ページ分割 → 各部品（タブ / 件数 / 表 / ページネーション）へ受け渡す。
import { useMemo, useState } from "react";
import TaskPagination from "@/components/task/TaskPagination";
import TaskTable from "@/components/task/TaskTable";
import TaskTabs from "@/components/task/TaskTabs";
import type { TaskItem, TaskTabKey } from "@/components/task/types";

type TaskArchiveProps = {
    tasks: TaskItem[];
    pageSize?: number; // 1ページあたりの件数（既定 5）
};

function TaskArchive({ tasks, pageSize = 5 }: TaskArchiveProps) {
    const [activeTab, setActiveTab] = useState<TaskTabKey>("not-submitted");
    const [currentPage, setCurrentPage] = useState(1);

    // タブ別の件数（ピル表示用）
    const notSubmittedCount = useMemo(
        () => tasks.filter((t) => t.status === "not-submitted").length,
        [tasks],
    );
    const allCount = tasks.length;

    // アクティブタブでのフィルタ結果
    const filteredTasks = useMemo(() => {
        if (activeTab === "all") return tasks;
        return tasks.filter((t) => t.status === "not-submitted");
    }, [tasks, activeTab]);

    const totalItems = filteredTasks.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    // ページ範囲を安全側に丸める（フィルタでページ数が減った場合に対応）
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const pagedTasks = filteredTasks.slice(startIndex, startIndex + pageSize);

    const startItem = totalItems === 0 ? 0 : startIndex + 1;
    const endItem = startIndex + pagedTasks.length;

    // タブ切り替え時は1ページ目へ戻す
    const handleTabChange = (tab: TaskTabKey) => {
        setActiveTab(tab);
        setCurrentPage(1);
    };

    const resultsTitle =
        activeTab === "not-submitted" ? "未提出タスク" : "すべてのタスク";

    return (
        <section className="flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {/* タブ */}
            <TaskTabs
                activeTab={activeTab}
                notSubmittedCount={notSubmittedCount}
                allCount={allCount}
                onChange={handleTabChange}
            />

            {/* 件数表示 */}
            <div className="flex w-full items-baseline gap-2">
                <span className="text-lg font-bold text-[#2b2b2b]">
                    {resultsTitle}
                </span>
                <span className="text-base text-gray-400">
                    {totalItems} 件が該当しました
                </span>
            </div>

            {/* 表 */}
            <TaskTable tasks={pagedTasks} />

            {/* ページネーション */}
            <TaskPagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={totalItems}
                startItem={startItem}
                endItem={endItem}
                onPageChange={setCurrentPage}
            />
        </section>
    );
}

export default TaskArchive;
