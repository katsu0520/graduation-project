"use client";

import TaskBlockItem from "./TaskBlockItem";
import type { TaskBlock } from "./types";

type TaskBlockListProps = {
  tasks: TaskBlock[];
  onChange: (id: number, key: keyof TaskBlock, value: string) => void;
  onRemove: (id: number) => void;
  onAdd: () => void;
};

function TaskBlockList({ tasks, onChange, onRemove, onAdd }: TaskBlockListProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-3.5">
        {tasks.map((task, index) => (
          <TaskBlockItem
            key={task.id}
            task={task}
            index={index}
            onChange={onChange}
            onRemove={onRemove}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-[#0071bc] bg-white p-2.5 text-[15px] font-semibold text-[#0071bc] hover:bg-[#e5f2fa]"
      >
        ＋ タスクを追加する
      </button>
    </div>
  );
}

export default TaskBlockList;
