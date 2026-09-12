// 未提出タスク一覧セクション。タスク配列を受け取り未提出のみを一覧表示する。
import CardSection from "@/components/common/CardSection";
import TaskRow from "@/components/home/TaskRow";

export type Task = {
    id: string;
    name: string;
    due: string;
    dueVariant: "red" | "gray";
    submitted: boolean;
};

type TaskListProps = {
    tasks: Task[];
    viewAllHref?: string;
};


function TaskList({ tasks, viewAllHref }: TaskListProps) {
    const unsubmittedTasks = tasks.filter((task) => !task.submitted);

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
                    <TaskRow key={task.id} task={task} />
                ))}
                </div>
            ) : (
                <p className="text-md text-gray-400">未提出のタスクはありません。</p>
            )}
        </CardSection>
    );
}

export default TaskList;
