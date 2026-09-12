// タスク表の1行。マーカー / 属性タグ / タスク名 / ステータス / 提出期限 を表示する。
// 期限超過・未提出・必須のタスクは重要行として強調する（左赤ボーダー・薄赤背景・赤文字）。
import Dot from "@/components/common/Dot";
import {
    ImportantBadge,
    StatusBadge,
    TagBadge,
} from "@/components/common/Badges";
import { taskTagColorClass } from "@/components/common/badge";
import { isImportantTask, type TaskItem } from "@/components/task/types";

type TaskTableRowProps = {
    task: TaskItem;
};

// 提出期限の文字色クラス
const dueColorMap: Record<TaskItem["dueVariant"], string> = {
    red: "text-[#ff5c5c] font-semibold",
    gray: "text-gray-400 font-semibold",
    done: "text-gray-400 font-normal",
};

function TaskTableRow({ task }: TaskTableRowProps) {
    const important = isImportantTask(task);
    const submitted = task.status === "submitted";

    // 行全体のスタイル（重要行は強調）
    const rowClass = important
        ? "border-l-4 border-[#ff5c5c] bg-[#fff7f7] pl-2"
        : "";

    // タスク名の文字色・太さ
    let nameClass: string;
    if (important) {
        nameClass = "font-bold text-[#b91c1c]";
    } else if (submitted) {
        nameClass = "font-normal text-gray-500";
    } else if (task.required) {
        nameClass = "font-bold text-[#2b2b2b]";
    } else {
        nameClass = "font-normal text-gray-500";
    }

    return (
        <div
            className={`flex items-center gap-1 border-b border-gray-200 px-3 py-3.5 last:border-b-0 ${rowClass}`}
        >
            {/* マーカー（未提出のみ赤い丸） */}
            <Dot show={!submitted} wrapperClassName="w-6" />

            {/* 属性タグ */}
            <div className="w-[110px] shrink-0">
                <TagBadge
                    label={task.tagLabel}
                    colorClass={taskTagColorClass[task.tag]}
                    dimmed={submitted}
                />
            </div>

            {/* タスク名（重要バッジ付き） */}
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                    {important && <ImportantBadge />}
                    <span className={`truncate text-[17px] ${nameClass}`}>
                        {task.name}
                    </span>
                </div>
            </div>

            {/* ステータス */}
            <div className="w-[110px] shrink-0">
                <StatusBadge status={task.status} />
            </div>

            {/* 提出期限 */}
            <div
                className={`w-[150px] shrink-0 text-right text-[15px] ${dueColorMap[task.dueVariant]}`}
            >
                {task.due}
            </div>
        </div>
    );
}

export default TaskTableRow;
