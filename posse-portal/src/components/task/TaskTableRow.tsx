import {
  TaskDot,
  TaskImportantBadge,
  TaskStatusBadge,
  TaskTagBadge,
} from "@/components/task/TaskBadges";
import { isImportantTask, type TaskItem } from "@/components/task/types";

type TaskTableRowProps = {
  task: TaskItem;
};

const dueColorMap: Record<TaskItem["dueVariant"], string> = {
  red: "text-[#ff5c5c] font-semibold",
  gray: "text-gray-400 font-semibold",
  done: "text-gray-400 font-normal",
};

function TaskTableRow({ task }: TaskTableRowProps) {
  const important = isImportantTask(task);
  const submitted = task.status === "submitted";

  const rowClass = important
    ? "border-l-4 border-[#ff5c5c] bg-[#fff7f7] pl-2"
    : "";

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
      <TaskDot show={!submitted} wrapperClassName="w-6" />

      <div className="w-[110px] shrink-0">
        <TaskTagBadge tag={task.tag} label={task.tagLabel} dimmed={submitted} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          {important && <TaskImportantBadge />}
          <span className={`truncate text-[17px] ${nameClass}`}>
            {task.name}
          </span>
        </div>
      </div>

      <div className="w-[110px] shrink-0">
        <TaskStatusBadge status={task.status} />
      </div>

      <div
        className={`w-[150px] shrink-0 text-right text-[15px] ${dueColorMap[task.dueVariant]}`}
      >
        {task.due}
      </div>
    </div>
  );
}

export default TaskTableRow;
