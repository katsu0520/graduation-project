import type { Task } from "@/types/task";
import { formatAbsoluteDateTime } from "@/lib/formatDate";

type TaskRowProps = {
  task: Task;
};

function TaskRow({ task }: TaskRowProps) {
  const isOverdue = new Date(task.dueAt) < new Date();
  const dueColorClass = isOverdue ? "text-[#ff5c5c]" : "text-gray-400";

  return (
    <div className="flex items-center gap-3 border-b border-gray-200 py-3 last:border-b-0 last:pb-0">
      {/* 赤い丸マーカー */}
      <div className="flex w-4 shrink-0 items-center justify-center">
        <span className="size-1.5 rounded-full bg-[#ff5c5c]" />
      </div>

      {/* タスク名 */}
      <div className="text-md min-w-0 flex-1 truncate font-semibold">
        {task.title}
      </div>

      {/* ステータスバッジ（未提出） */}
      <div className="w-30 shrink-0">
        <span className="inline-flex rounded-xl bg-[#fff0f0] px-2.5 py-1 text-sm font-semibold text-[#ff5c5c]">
          未提出
        </span>
      </div>

      {/* 提出期限 */}
      <div
        className={`w-40 shrink-0 text-center font-semibold ${dueColorClass}`}
      >
        {formatAbsoluteDateTime(task.dueAt)}
      </div>
    </div>
  );
}

export default TaskRow;
