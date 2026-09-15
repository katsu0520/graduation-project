"use client";

import { useState } from "react";
import CardSection from "@/components/common/CardSection";
import TaskRow from "@/components/home/TaskRow";
import NoticeTaskDetailModal from "./NoticeTaskDetailModal";
import type { TaskWithNotice } from "@/types/task";

type TaskListProps = {
  tasks: TaskWithNotice[];
};

function TaskList({ tasks }: TaskListProps) {
  const unsubmittedTasks = tasks.filter((task) => !task.submitted);
  const [selected, setselected] = useState<TaskWithNotice | null>(null);

  return (
    <CardSection title="未提出タスク一覧" viewAllLabel="すべてのタスクを見る →">
      {/* タスク一覧（件数は可変） */}
      {unsubmittedTasks.length > 0 ? (
        <div className="flex flex-col">
          {unsubmittedTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => setselected(task)}
              className="text-left"
            >
              <TaskRow key={task.id} task={task} />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-md text-gray-400">未提出のタスクはありません。</p>
      )}

      {selected && (
        <NoticeTaskDetailModal
          title={selected.title}
          notice={selected.notice}
          task={selected}
          onClose={() => setselected(null)}
          submitLavel="提出済みにする"
          onSubmit={() => setselected(null)}
        />
      )}
    </CardSection>
  );
}

export default TaskList;
