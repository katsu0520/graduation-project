"use client";

import { useState } from "react";
import NoticeTaskDetailModal from "@/components/home/NoticeTaskDetailModal";
import { formatAbsoluteDateTime } from "@/lib/formatDate";
import type { TaskWithNotice } from "@/types/task";

type GroupTaskListProps = {
  tasks: TaskWithNotice[];
};

function GroupTaskList({ tasks }: GroupTaskListProps) {
  const [submittedIds, setSubmittedIds] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<TaskWithNotice | null>(null);

  const visibleTasks = tasks.filter(
    (task) => !task.submitted && !submittedIds.has(task.id),
  );

  const markSubmitted = (id: number) => {
    setSubmittedIds((prev) => new Set(prev).add(id));
    setSelected(null);
  };

  if (visibleTasks.length === 0) {
    return <p className="text-md text-gray-400">未提出のタスクはありません。</p>;
  }

  return (
    <>
      <div className="flex flex-col">
        {visibleTasks.map((task) => (
          <button
            key={task.id}
            type="button"
            onClick={() => setSelected(task)}
            className="flex w-full items-center gap-3 border-b border-[#e5e8ea] py-3 text-left last:border-b-0 last:pb-0 hover:bg-[#fafbfd]"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-base font-semibold text-[#2b2b2b]">
                {task.title}
              </span>
              <span className="text-[13px] text-[#8a8a8a]">
                期限: {formatAbsoluteDateTime(task.dueAt)}
              </span>
            </div>
            <span className="inline-flex shrink-0 rounded-xl bg-[#fff0f0] px-2.5 py-1 text-sm font-semibold text-[#ff5c5c]">
              未提出
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <NoticeTaskDetailModal
          title={selected.title}
          notice={selected.notice}
          task={selected}
          onClose={() => setSelected(null)}
          submitLavel="提出済みにする"
          onSubmit={() => markSubmitted(selected.id)}
        />
      )}
    </>
  );
}

export default GroupTaskList;
