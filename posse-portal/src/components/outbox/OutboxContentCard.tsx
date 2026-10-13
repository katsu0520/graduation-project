"use client";

// お知らせの内容カード（元HTML buildNotice の2枚目 .card-section）。
//   ・タイトル（必須・maxlength 80）
//   ・本文（必須・textarea）
//   ・添付ファイル（任意・ファイル選択 → 名前チップで一覧・個別削除）
//
// 入力値（title/body/files）と変更は親（OutboxNoticeForm）が管理する。
// エラー枠（titleError/bodyError）は N5 のバリデーションで使う。

import { useId } from "react";

type OutboxContentCardProps = {
  title: string;
  body: string;
  // 添付ファイル名の一覧（元HTML st.files は名前のみ保持）。
  files: string[];
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  // 選択されたファイル（名前を抽出して追加する）。
  onAddFiles: (fileNames: string[]) => void;
  onRemoveFile: (index: number) => void;
  titleError?: boolean;
  bodyError?: boolean;
};

// お知らせ（ベル）アイコン（元HTML I.bell）。
function BellIcon() {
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
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </svg>
  );
}

// クリップ（添付）アイコン（元HTML I.clip）。
function ClipIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

// ✕アイコン（元HTML I.x）。
function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

// 必須ラベル（元HTML .req）。
function RequiredChip() {
  return (
    <span className="bg-[#FFF0F1] text-red inline-flex h-[20px] items-center rounded-[6px] px-[8px] text-[11.5px] font-bold">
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

function OutboxContentCard({
  title,
  body,
  files,
  onTitleChange,
  onBodyChange,
  onAddFiles,
  onRemoveFile,
  titleError = false,
  bodyError = false,
}: OutboxContentCardProps) {
  const titleId = useId();
  const bodyId = useId();
  const fileId = useId();

  // ファイル選択 → 名前を抽出して親へ渡す（元HTML onFiles。value はリセット）。
  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    onAddFiles(Array.from(list).map((f) => f.name));
  };

  return (
    // 元: .card-section（お知らせの内容）
    <section className="border-border flex min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] border bg-card p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <BellIcon />
        お知らせの内容
      </div>

      {/* タイトル（元: #f-title） */}
      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor={titleId}
          className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
        >
          タイトル
          <RequiredChip />
        </label>
        <input
          id={titleId}
          type="text"
          maxLength={80}
          value={title}
          placeholder="お知らせのタイトルを入力してください"
          onChange={(e) => onTitleChange(e.target.value)}
          className={`text-text focus:border-brand placeholder:text-disabled h-[44px] w-full rounded-[12px] border bg-white px-[14px] text-[15px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none ${
            titleError
              ? "border-red shadow-[0_0_0_3px_rgba(240,91,104,0.10)]"
              : "border-border"
          }`}
        />
        {titleError && (
          <div className="text-red text-[12.5px] font-bold">
            タイトルを入力してください
          </div>
        )}
      </div>

      {/* 本文（元: #f-body） */}
      <div className="flex flex-col gap-[7px]">
        <label
          htmlFor={bodyId}
          className="text-text flex items-center gap-[8px] text-[14.5px] font-bold"
        >
          本文
          <RequiredChip />
        </label>
        <textarea
          id={bodyId}
          value={body}
          placeholder="お知らせの内容を入力してください"
          onChange={(e) => onBodyChange(e.target.value)}
          className={`text-text focus:border-brand placeholder:text-disabled min-h-[160px] w-full resize-y rounded-[12px] border bg-white px-[14px] py-[11px] text-[15px] leading-[1.7] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none ${
            bodyError
              ? "border-red shadow-[0_0_0_3px_rgba(240,91,104,0.10)]"
              : "border-border"
          }`}
        />
        {bodyError && (
          <div className="text-red text-[12.5px] font-bold">
            本文を入力してください
          </div>
        )}
      </div>

      {/* 添付ファイル（元: 添付の field） */}
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
          添付ファイル
          <OptionalChip />
        </div>
        {/* 元: .file-drop（クリックでファイル選択） */}
        <label className="border-sky-blue text-muted hover:border-brand hover:text-brand bg-page flex cursor-pointer items-center justify-center gap-[8px] rounded-[12px] border-[1.5px] border-dashed p-[18px] text-center text-[14px] font-semibold">
          <ClipIcon className="h-[17px] w-[17px]" />
          クリックしてファイルを選択
          <input
            id={fileId}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              // 同じファイルを続けて選べるよう value をリセット（元HTML onFiles）。
              e.target.value = "";
            }}
          />
        </label>
        {/* 元: .file-list（添付名チップ） */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-[8px]">
            {files.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="border-border text-body-text inline-flex h-[30px] items-center gap-[6px] rounded-[8px] border bg-white pr-[8px] pl-[12px] text-[13px] font-semibold"
              >
                <ClipIcon className="h-[14px] w-[14px]" />
                {name}
                <button
                  type="button"
                  aria-label="外す"
                  onClick={() => onRemoveFile(i)}
                  className="border-border text-muted hover:bg-red flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[var(--color-border)] hover:text-white"
                >
                  <CloseIcon className="h-[12px] w-[12px]" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default OutboxContentCard;
