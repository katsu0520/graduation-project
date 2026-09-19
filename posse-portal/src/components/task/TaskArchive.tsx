"use client";

import { useMemo, useState } from "react";
import TaskPagination from "@/components/task/TaskPagination";
import TaskSection from "@/components/task/TaskSection";
import TaskTable from "@/components/task/TaskTable";
import TaskTabs from "@/components/task/TaskTabs";
import type { TaskItem, TaskTabKey } from "@/components/task/types";

type TaskArchiveProps = {
  tasks: TaskItem[];
  pageSize?: number;
};

function TaskArchive({ tasks, pageSize = 5 }: TaskArchiveProps) {
  const [activeTab, setActiveTab] = useState<TaskTabKey>("not-submitted");
  const [currentPage, setCurrentPage] = useState(1);

  const notSubmittedCount = useMemo(
    () => tasks.filter((t) => t.status === "not-submitted").length,
    [tasks],
  );
  const allCount = tasks.length;

  const filteredTasks = useMemo(() => {
    if (activeTab === "all") return tasks;
    return tasks.filter((t) => t.status === "not-submitted");
  }, [tasks, activeTab]);

  const totalItems = filteredTasks.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedTasks = filteredTasks.slice(startIndex, startIndex + pageSize);

  const startItem = totalItems === 0 ? 0 : startIndex + 1;
  const endItem = startIndex + pagedTasks.length;

  const handleTabChange = (tab: TaskTabKey) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const resultsTitle =
    activeTab === "not-submitted" ? "未提出タスク" : "すべてのタスク";

  return (
    <TaskSection>
      <TaskTabs
        activeTab={activeTab}
        notSubmittedCount={notSubmittedCount}
        allCount={allCount}
        onChange={handleTabChange}
      />

      <div className="flex w-full items-baseline gap-2">
        <span className="text-lg font-bold text-[#2b2b2b]">{resultsTitle}</span>
        <span className="text-base text-gray-400">
          {totalItems} 件が該当しました
        </span>
      </div>

      <TaskTable tasks={pagedTasks} />

      <TaskPagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={totalItems}
        startItem={startItem}
        endItem={endItem}
        onPageChange={setCurrentPage}
      />
    </TaskSection>
  );
}

export default TaskArchive;
