"use client";

import { useState } from "react";
import Field from "../Field";
import TaskBlockList from "./TaskBlockList";
import type { TaskBlock } from "./types";

type NoticeComposerProps = {
  enabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
};

function NoticeComposer({ enabled, onToggleEnabled }: NoticeComposerProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [taskEnabled, setTaskEnabled] = useState(false);
  const [tasks, setTasks] = useState<TaskBlock[]>([]);
  const [taskCounter, setTaskCounter] = useState(0);

  const addTask = () => {
    const nextId = taskCounter + 1;
    setTaskCounter(nextId);
    setTasks((prev) => [...prev, { id: nextId, name: "", due: "", formUrl: "" }]);
  };

  const removeTask = (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTask = (id: number, key: keyof TaskBlock, value: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [key]: value } : t)),
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <label className="flex w-fit cursor-pointer items-center gap-2 text-[15px] font-semibold text-[#2b2b2b]">
        <input
          type="checkbox"
          className="size-4 accent-[#0071bc]"
          checked={enabled}
          onChange={(e) => onToggleEnabled(e.target.checked)}
        />
        <span>グループ作成と同時にお知らせを送る</span>
      </label>

      {enabled && (
        <div className="flex flex-col gap-5">
          <Field
            label="タイトル"
            placeholder="お知らせのタイトルを入力してください"
            value={title}
            onChange={setTitle}
          />
          <Field
            label="本文"
            placeholder="お知らせ内容を入力してください"
            value={body}
            onChange={setBody}
            textarea
          />

          <div className="flex w-full flex-col gap-2">
            <label className="text-[15px] font-semibold text-[#2b2b2b]">
              ファイル添付
            </label>
            <div className="cursor-pointer rounded-lg border-[1.5px] border-dashed border-[#c9ced3] bg-[#fafbfd] p-5 text-center text-[15px] text-[#8a8a8a] hover:border-[#0071bc] hover:bg-[#f0f3f5] hover:text-[#0071bc]">
              📎 ファイルをドラッグ&ドロップ、またはクリックして選択（任意）
            </div>
          </div>

          <div className="flex w-full flex-col gap-3">
            <label className="flex w-fit cursor-pointer items-center gap-2 text-[15px] font-semibold text-[#2b2b2b]">
              <input
                type="checkbox"
                className="size-4 accent-[#0071bc]"
                checked={taskEnabled}
                onChange={(e) => setTaskEnabled(e.target.checked)}
              />
              <span>タスクを追加する</span>
            </label>

            {taskEnabled && (
              <TaskBlockList
                tasks={tasks}
                onChange={updateTask}
                onRemove={removeTask}
                onAdd={addTask}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NoticeComposer;
