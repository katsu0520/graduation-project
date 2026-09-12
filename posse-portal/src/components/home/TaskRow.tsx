// タスク一覧の1行。マーカー・タスク名・ステータスバッジ・期限を表示する。
// クリックで詳細モーダルを開く。
import type { Task } from "@/components/home/types";

type TaskRowProps = {
    task: Task;
    onClick: (id: string) => void;
};

function TaskRow({ task, onClick }: TaskRowProps) {
    const dueColorClass =
        task.dueVariant === "red" ? "text-[#ff5c5c]" : "text-gray-400";

    return (
        <div
            onClick={() => onClick(task.id)}
            className="flex cursor-pointer items-center gap-3 border-b border-gray-200 py-3 transition-colors last:border-b-0 last:pb-0 hover:bg-[#fafbfd]"
        >
            {/* 赤い丸マーカー */}
            <div className="flex w-4 shrink-0 items-center justify-center">
                <span className="size-1.5 rounded-full bg-[#ff5c5c]" />
            </div>

            {/* タスク名 */}
            <div className="text-md min-w-0 flex-1 truncate font-semibold">
                {task.name}
            </div>

            {/* ステータスバッジ（未提出） */}
            <div className="w-30 shrink-0">
                <span className="inline-flex rounded-xl bg-[#fff0f0] px-2.5 py-1 text-sm font-semibold text-[#ff5c5c]">
                    未提出
                </span>
            </div>

            {/* 提出期限 */}
            <div className={`w-40 shrink-0 text-center font-semibold ${dueColorClass}`}>
                {task.due}
            </div>
        </div>
    );
}

export default TaskRow;
