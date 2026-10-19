"use client";

// 「やること」カード（元HTML buildNotice の3枚目 .card-section + toggleTask）。
//   トグルで ON のとき、やることタイトル / 内容 / 提出期限 / 提出フォーム / 必須フラグ を表示。
//   お知らせ一覧とやること一覧の両方に表示される旨の説明つき（元HTML .section-sub）。
//
// 入力値（TaskDraft）と ON/OFF、各変更は親（OutboxNoticeForm）が管理する。
// エラー枠（titleError/bodyError/dueError）は N5 のバリデーションで使う。

import { useId } from "react";

// やることの入力値（元HTML st.task 相当。発信時に組み立てる）。
export type TaskDraft = {
  title: string;
  body: string;
  // 提出期限（datetime-local の値 "YYYY-MM-DDTHH:mm"）。
  due: string;
  // 提出フォームのリンク（任意）。
  form: string;
  // 必須のやることか（元HTML t-required。既定 ON）。
  required: boolean;
};

export const EMPTY_TASK: TaskDraft = {
  title: "",
  body: "",
  due: "",
  form: "",
  required: true,
};

type OutboxTaskCardProps = {
  enabled: boolean;
  task: TaskDraft;
  onToggle: (on: boolean) => void;
  onChange: (next: TaskDraft) => void;
  titleError?: boolean;
  bodyError?: boolean;
  dueError?: boolean;
};

// チェック（丸）アイコン（元HTML I.check）。
function CheckIcon() {
  return (
    <svg
      className="text-brand h-[20px] w-[20px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}

// 必須ラベル（元HTML .req）。
function RequiredChip() {
  return (
    <span className="text-red inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold">
      必須
    </span>
  );
}

// 任意ラベル（元HTML .opt）。
function OptionalChip() {
  return (
    <span className="bg-mist text-muted inline-flex h-[20px] items-center rounded-[6px] px-[8px] text-[11.5px] font-bold">
      任意
    </span>
  );
}

// トグルスイッチ（元HTML .switch / .track）。
function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <label className="text-text flex w-fit cursor-pointer items-center gap-[10px] text-[14.5px] font-bold">
      <input
        type="checkbox"
        className="peer absolute h-0 w-0 opacity-0"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {/* トラック（元: .switch .track。チェックで brand + つまみ移動） */}
      <span className="bg-border peer-checked:bg-brand peer-focus-visible:outline-brand relative h-[24px] w-[42px] shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-[3px] after:left-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgba(0,0,0,0.2)] after:transition-transform peer-checked:after:translate-x-[18px]" />
      <span>{label}</span>
    </label>
  );
}

function OutboxTaskCard({
  enabled,
  task,
  onToggle,
  onChange,
  titleError = false,
  bodyError = false,
  dueError = false,
}: OutboxTaskCardProps) {
  const titleId = useId();
  const bodyId = useId();
  const dueId = useId();
  const formId = useId();

  // 1項目だけ更新するヘルパ。
  const set = <K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) =>
    onChange({ ...task, [key]: value });

  const inputCls = (err: boolean) =>
    `text-text focus:border-brand placeholder:text-disabled h-[44px] w-full rounded-[12px] border bg-white px-[14px] text-[15px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none ${
      err
        ? "border-red shadow-[0_0_0_3px_rgba(240,91,104,0.10)]"
        : "border-border"
    }`;

  return (
    // 元: .card-section（やること）
    <section className="border-border bg-card flex min-w-0 flex-col gap-[14px] overflow-hidden rounded-[16px] border p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <CheckIcon />
        やること
        <OptionalChip />
      </div>
      <div className="text-muted text-[13.5px] leading-[1.7]">
        このお知らせに「やること」を1つ付けられます。お知らせ一覧とやること一覧の両方に表示されます。
      </div>

      <Switch
        checked={enabled}
        onChange={onToggle}
        label="このお知らせに「やること」を付ける"
      />

      {/* ON のときだけ中身を表示（元: #task-block display:flex） */}
      {enabled && (
        // 元: .task-card（mist 背景の枠）
        <div className="bg-mist border-border flex flex-col gap-[16px] rounded-[14px] border p-[18px]">
          <div className="text-muted text-[13px] font-bold">やること</div>

          {/* やることのタイトル（元: #f-ttitle） */}
          <div className="flex flex-col gap-[7px]">
            <label
              htmlFor={titleId}
              className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
            >
              やることのタイトル
              <RequiredChip />
            </label>
            <input
              id={titleId}
              type="text"
              value={task.title}
              placeholder="例：事前アンケートへの回答"
              onChange={(e) => set("title", e.target.value)}
              className={inputCls(titleError)}
            />
            {titleError && (
              <div className="text-red text-[12.5px] font-bold">
                やることのタイトルを入力してください
              </div>
            )}
          </div>

          {/* やることの内容（元: #f-tbody） */}
          <div className="flex flex-col gap-[7px]">
            <label
              htmlFor={bodyId}
              className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
            >
              やることの内容
              <RequiredChip />
            </label>
            <textarea
              id={bodyId}
              value={task.body}
              placeholder="何をしてほしいかを書いてください"
              onChange={(e) => set("body", e.target.value)}
              className={`text-text focus:border-brand placeholder:text-disabled min-h-[84px] w-full resize-y rounded-[12px] border bg-white px-[14px] py-[11px] text-[15px] leading-[1.7] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none ${
                bodyError
                  ? "border-red shadow-[0_0_0_3px_rgba(240,91,104,0.10)]"
                  : "border-border"
              }`}
            />
            {bodyError && (
              <div className="text-red text-[12.5px] font-bold">
                やることの内容を入力してください
              </div>
            )}
          </div>

          {/* 提出期限 + 提出フォーム（元: .two-col） */}
          <div className="grid grid-cols-2 gap-[16px] max-[820px]:grid-cols-1">
            <div className="flex flex-col gap-[7px]">
              <label
                htmlFor={dueId}
                className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
              >
                提出期限
                <RequiredChip />
              </label>
              <input
                id={dueId}
                type="datetime-local"
                value={task.due}
                onChange={(e) => set("due", e.target.value)}
                className={inputCls(dueError)}
              />
              {dueError && (
                <div className="text-red text-[12.5px] font-bold">
                  提出期限を入力してください
                </div>
              )}
            </div>
            <div className="flex flex-col gap-[7px]">
              <label
                htmlFor={formId}
                className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
              >
                提出フォームのリンク
                <OptionalChip />
              </label>
              <input
                id={formId}
                type="url"
                value={task.form}
                placeholder="https://forms.gle/..."
                onChange={(e) => set("form", e.target.value)}
                className={inputCls(false)}
              />
            </div>
          </div>

          {/* 必須フラグ（元: t-required） */}
          <label className="text-text flex w-fit items-center gap-[8px] text-[14px] font-bold">
            <input
              type="checkbox"
              className="accent-brand h-[17px] w-[17px]"
              checked={task.required}
              onChange={(e) => set("required", e.target.checked)}
            />
            <span>必須のやることにする</span>
          </label>
        </div>
      )}
    </section>
  );
}

export default OutboxTaskCard;
