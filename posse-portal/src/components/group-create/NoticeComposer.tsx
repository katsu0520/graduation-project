"use client";

import { useState } from "react";
import Field from "./Field";

type TaskBlock = {
  id: number;
  name: string;
  due: string;
  formUrl: string;
};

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
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-3.5">
                  {tasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="flex flex-col gap-3.5 rounded-lg border border-[#e5e8ea] bg-[#fafbfd] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-bold text-[#8a8a8a]">
                          タスク {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeTask(task.id)}
                          className="text-[13px] font-semibold text-[#8a8a8a] hover:text-[#ff5c5c]"
                        >
                          削除
                        </button>
                      </div>
                      <div className="flex w-full gap-4">
                        <TaskField
                          label="タスク名"
                          value={task.name}
                          onChange={(v) => updateTask(task.id, "name", v)}
                        />
                        <TaskField
                          label="提出期限"
                          placeholder="例：2026/09/30 23:59"
                          value={task.due}
                          onChange={(v) => updateTask(task.id, "due", v)}
                        />
                      </div>
                      <TaskField
                        label="フォームリンク（任意）"
                        placeholder="https://forms.gle/..."
                        value={task.formUrl}
                        onChange={(v) => updateTask(task.id, "formUrl", v)}
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addTask}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-[#0071bc] bg-white p-2.5 text-[15px] font-semibold text-[#0071bc] hover:bg-[#e5f2fa]"
                >
                  ＋ タスクを追加する
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type TaskFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

function TaskField({ label, placeholder, value, onChange }: TaskFieldProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label className="text-[13px] font-semibold text-[#8a8a8a]">{label}</label>
      <input
        type="text"
        className="h-[42px] w-full rounded-md border border-[#e5e8ea] bg-[#f7f9fa] px-3.5 text-base text-[#2b2b2b] placeholder:text-[#8a8a8a] outline-none focus:border-[#0071bc]"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default NoticeComposer;
