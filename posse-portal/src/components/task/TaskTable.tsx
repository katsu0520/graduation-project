// タスク表本体。table-head（列見出し）と行の繰り返しを描画する。
import TaskTableRow from "@/components/task/TaskTableRow";
import type { TaskItem } from "@/components/task/types";

type TaskTableProps = {
    tasks: TaskItem[];
};

function TaskTable({ tasks }: TaskTableProps) {
    return (
        <div className="w-full overflow-hidden rounded-[10px] border border-gray-200 bg-white">
            {/* 列見出し */}
            <div className="flex items-center border-b border-gray-200 bg-[#fafbfd] px-3 py-2.5">
                <div className="w-6 shrink-0" />
                <p className="w-[110px] shrink-0 text-base font-semibold text-gray-400">
                    属性
                </p>
                <p className="min-w-0 flex-1 text-base font-semibold text-gray-400">
                    タスク名
                </p>
                <p className="w-[110px] shrink-0 text-base font-semibold text-gray-400">
                    ステータス
                </p>
                <p className="w-[150px] shrink-0 text-right text-base font-semibold text-gray-400">
                    提出期限
                </p>
            </div>

            {/* 行 */}
            {tasks.length > 0 ? (
                tasks.map((task) => <TaskTableRow key={task.id} task={task} />)
            ) : (
                <p className="px-3 py-6 text-center text-base text-gray-400">
                    該当するタスクはありません。
                </p>
            )}
        </div>
    );
}

export default TaskTable;
