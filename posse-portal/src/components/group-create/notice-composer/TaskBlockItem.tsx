"use client";

import TaskField from "./TaskField";
import type { TaskBlock } from "./types";

type TaskBlockItemProps = {
  task: TaskBlock;
  index: number;
  onChange: (id: number, key: keyof TaskBlock, value: string) => void;
  onRemove: (id: number) => void;
};

function TaskBlockItem({ task, index, onChange, onRemove }: TaskBlockItemProps) {
  return (
    <div className="flex flex-col gap-3.5 rounded-lg border border-[#e5e8ea] bg-[#fafbfd] p-4">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-[#8a8a8a]">
          タスク {index + 1}
        </span>
        <button
          type="button"
          onClick={() => onRemove(task.id)}
          className="text-[13px] font-semibold text-[#8a8a8a] hover:text-[#ff5c5c]"
        >
          削除
        </button>
      </div>
      <div className="flex w-full gap-4">
        <TaskField
          label="タスク名"
          value={task.name}
          onChange={(v) => onChange(task.id, "name", v)}
        />
        <TaskField
          label="提出期限"
          placeholder="例：2026/09/30 23:59"
          value={task.due}
          onChange={(v) => onChange(task.id, "due", v)}
        />
      </div>
      <TaskField
        label="フォームリンク（任意）"
        placeholder="https://forms.gle/..."
        value={task.formUrl}
        onChange={(v) => onChange(task.id, "formUrl", v)}
      />
    </div>
  );
}

export default TaskBlockItem;
