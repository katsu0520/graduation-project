import CardSection from "@/components/common/CardSection";
import TaskRow from "@/components/home/TaskRow";
import type { Task } from "@/types/task";

type TaskListProps = {
  tasks: Task[];
};

function TaskList({ tasks }: TaskListProps) {
  const unsubmittedTasks = tasks.filter((task) => !task.submitted);

  return (
    <CardSection title="未提出タスク一覧" viewAllLabel="すべてのタスクを見る →">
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
