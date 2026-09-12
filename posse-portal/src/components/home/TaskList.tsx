// 未提出タスク一覧セクション。タスク配列を受け取り未提出のみを一覧表示する。
// クリックで詳細モーダルを開き、「提出済みにする」で一覧から除外しトーストを表示する。
"use client";

import { useState } from "react";
import CardSection from "@/components/common/CardSection";
import TaskDetailModal from "@/components/home/TaskDetailModal";
import TaskRow from "@/components/home/TaskRow";
import { useToast } from "@/components/common/ToastProvider";
import type { Task } from "@/components/home/types";

type TaskListProps = {
    tasks: Task[];
    viewAllHref?: string;
};

function TaskList({ tasks, viewAllHref }: TaskListProps) {
    const [items, setItems] = useState<Task[]>(tasks);
    const [openId, setOpenId] = useState<string | null>(null);
    const { showToast } = useToast();

    const unsubmittedTasks = items.filter((task) => !task.submitted);
    const openTaskItem = items.find((t) => t.id === openId) ?? null;

    const markSubmitted = (id: string) => {
        setItems((prev) =>
            prev.map((t) => (t.id === id ? { ...t, submitted: true } : t)),
        );
        setOpenId(null);
        showToast("提出済みにしました");
    };

    return (
        <CardSection
            title="未提出タスク一覧"
            viewAllHref={viewAllHref}
            viewAllLabel="すべてのタスクを見る →"
        >
            {/* タスク一覧（件数は可変） */}
            {unsubmittedTasks.length > 0 ? (
                <div className="flex flex-col">
                    {unsubmittedTasks.map((task) => (
                        <TaskRow key={task.id} task={task} onClick={setOpenId} />
                    ))}
                </div>
            ) : (
                <p className="text-md text-gray-400">未提出のタスクはありません。</p>
            )}

            {/* 詳細モーダル */}
            {openTaskItem && (
                <TaskDetailModal
                    task={openTaskItem}
                    onClose={() => setOpenId(null)}
                    onSubmit={markSubmitted}
                />
            )}
        </CardSection>
    );
}

export default TaskList;
