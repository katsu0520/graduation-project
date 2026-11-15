"use client";

// グループ作成タブの「お知らせを一緒に送る」カード（元HTML buildPage の4枚目 .card-section）。
//   お知らせの ON/OFF → タイトル・本文・添付ファイル
//   やることの ON/OFF → タイトル・内容・提出期限・提出フォームのリンク・必須にするか
// 入力値は親（GroupCreateForm）が持つ。OFF にしても入力値は消さない（元HTMLも非表示にするだけ）。
// 入力チェックとエラー表示は Issue6 で追加する。
//
// 元HTML（後勝ちの上書き適用後の最終値）:
//   .switch  { inline-flex / items-center / gap:10px / 700 / 14.5px / #17324D / w:fit-content }
//   .track   { 42x24 / radius:999px / bg:#E3EDF4 / transition:background .15s }
//            ::after { 18px 円 / left:3px / top:3px / bg:#fff / shadow:0 1px 3px rgba(0,0,0,.2) / transition:transform .15s }
//            :checked { bg:#1683D8 / ::after translateX(18px) }  :focus-visible { outline:2px solid #1683D8 / offset:2px }
//   .sub-block { flex-col / gap:18px / border-top:1px solid #E3EDF4 / padding-top:18px }
//   .task-card { bg:#EAF5FB / border:1px solid #E3EDF4 / radius:14px / padding:18px / flex-col / gap:16px }
//   .task-card-label { 700 / 13px / #718096 }

import { useId, type ChangeEvent, type ReactNode } from "react";
import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import { SectionIcon } from "@/components/groupCreate/icons";
import type { GroupNoticeDraft, GroupNoticeTask } from "@/types/groupCreate";

const labelClass =
  "flex flex-wrap items-center gap-x-[8px] gap-y-[2px] text-[14.5px] leading-[normal] font-bold text-[#17324D]";
const inputClass =
  "w-full rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[14px] text-[15px] text-[#17324D] placeholder:text-[#AAB7C4] focus:border-[#1683D8] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none";
const textareaClass = `${inputClass} block resize-y py-[11px] leading-[1.7]`;

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function RequiredBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold text-[#F05B68]">
      必須
    </span>
  );
}

function OptionalBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#EAF5FB] px-[8px] text-[11.5px] font-bold text-[#718096]">
      任意
    </span>
  );
}

// 元HTML I.clip
function ClipIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps} strokeWidth={2} className={className}>
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

// ON/OFF スイッチ（元: .switch / .track）。
function Switch({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="inline-flex w-fit cursor-pointer items-center gap-[10px] text-[14.5px] font-bold text-[#17324D]">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute size-0 opacity-0"
      />
      <span
        aria-hidden="true"
        className={`relative h-[24px] w-[42px] shrink-0 rounded-[999px] transition-[background-color] duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1683D8] peer-focus-visible:outline-solid after:absolute after:top-[3px] after:left-[3px] after:size-[18px] after:rounded-full after:bg-[#FFFFFF] after:shadow-[0_1px_3px_rgba(0,0,0,0.2)] after:transition-transform after:duration-150 after:content-[''] ${
          checked ? "bg-[#1683D8] after:translate-x-[18px]" : "bg-[#E3EDF4]"
        }`}
      />
      <span>{children}</span>
    </label>
  );
}

type GroupNoticeSectionProps = {
  value: GroupNoticeDraft;
  onChange: (patch: Partial<GroupNoticeDraft>) => void;
};

function GroupNoticeSection({ value, onChange }: GroupNoticeSectionProps) {
  const id = useId();
  const updateTask = (patch: Partial<GroupNoticeTask>) =>
    onChange({ task: { ...value.task, ...patch } });

  // 選んだファイルを今までの一覧の後ろに足す（元HTML onFiles）。
  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    // 同じファイルを続けて選んでも change が発火するよう、選択状態は毎回空にする。
    e.target.value = "";
    if (picked.length) onChange({ files: [...value.files, ...picked] });
  };

  const removeFile = (index: number) =>
    onChange({ files: value.files.filter((_, i) => i !== index) });

  return (
    <GroupCreateSection
      icon={<SectionIcon name="bell" />}
      title="お知らせを一緒に送る"
      titleExtra={<OptionalBadge />}
      description="グループを作るのと同時に、最初のお知らせを送ることができます。送らずに作成して、あとから発信することもできます。"
    >
      <Switch
        checked={value.enabled}
        onChange={(on) => onChange({ enabled: on })}
      >
        グループ作成と同時にお知らせを送る
      </Switch>

      {value.enabled && (
        <div className="flex flex-col gap-[18px] border-t border-solid border-[#E3EDF4] pt-[18px]">
          {/* お知らせのタイトル */}
          <div className="flex min-w-0 flex-col gap-[7px]">
            <label htmlFor={`${id}-n-title`} className={labelClass}>
              お知らせのタイトル
              <RequiredBadge />
            </label>
            <input
              id={`${id}-n-title`}
              type="text"
              placeholder="お知らせのタイトルを入力してください"
              value={value.title}
              onChange={(e) => onChange({ title: e.target.value })}
              className={`${inputClass} h-[44px]`}
            />
          </div>

          {/* 本文 */}
          <div className="flex min-w-0 flex-col gap-[7px]">
            <label htmlFor={`${id}-n-body`} className={labelClass}>
              本文
              <RequiredBadge />
            </label>
            <textarea
              id={`${id}-n-body`}
              placeholder="お知らせの内容を入力してください"
              value={value.body}
              onChange={(e) => onChange({ body: e.target.value })}
              className={`${textareaClass} min-h-[88px]`}
            />
          </div>

          {/* 添付ファイル */}
          <div className="flex min-w-0 flex-col gap-[7px]">
            <div className={labelClass}>
              添付ファイル
              <OptionalBadge />
            </div>
            {/* 元: .file-drop { flex / center / gap:8px / border:1.5px dashed #BFE7FA / radius:12px / padding:18px /
                    #718096 / 14px / 600 / bg:#F5FAFE } :hover { border:#1683D8 / #1683D8 } svg { 17px } */}
            <label className="flex cursor-pointer items-center justify-center gap-[8px] rounded-[12px] border-[1.5px] border-dashed border-[#BFE7FA] bg-[#F5FAFE] p-[18px] text-center text-[14px] font-semibold text-[#718096] hover:border-[#1683D8] hover:text-[#1683D8]">
              <ClipIcon className="size-[17px]" />
              クリックしてファイルを選択
              <input
                type="file"
                multiple
                onChange={handleFiles}
                className="hidden"
              />
            </label>
            {/* 元: .file-list { flex / wrap / gap:8px } */}
            <div className="flex flex-wrap gap-[8px]">
              {value.files.map((file, i) => (
                // 元: .file-list .f { inline-flex / gap:6px / h:30px / padding:0 8px 0 12px / radius:8px / bg:#fff /
                //       border:1px solid #E3EDF4 / 13px / 600 / #334155 }
                <span
                  key={`${file.name}-${i}`}
                  className="inline-flex h-[30px] items-center gap-[6px] rounded-[8px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] pr-[8px] pl-[12px] text-[13px] font-semibold text-[#334155]"
                >
                  <ClipIcon className="size-[14px]" />
                  {file.name}
                  {/* 元: .chip-x { 20px 円 / bg:#E3EDF4 / #718096 } :hover { bg:#F05B68 / #fff } svg { 12px } */}
                  <button
                    type="button"
                    aria-label={`${file.name}を外す`}
                    onClick={() => removeFile(i)}
                    className="flex size-[20px] cursor-pointer items-center justify-center rounded-full border-none bg-[#E3EDF4] text-[#718096] hover:bg-[#F05B68] hover:text-[#FFFFFF]"
                  >
                    <svg {...svgProps} strokeWidth={3} className="size-[12px]">
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          </div>

          <Switch
            checked={value.taskEnabled}
            onChange={(on) => onChange({ taskEnabled: on })}
          >
            このお知らせに「やること」を付ける
          </Switch>

          {value.taskEnabled && (
            <div className="flex flex-col gap-[16px] rounded-[14px] border border-solid border-[#E3EDF4] bg-[#EAF5FB] p-[18px]">
              <div className="text-[13px] font-bold text-[#718096]">
                やること
              </div>

              {/* やることのタイトル */}
              <div className="flex min-w-0 flex-col gap-[7px]">
                <label htmlFor={`${id}-t-title`} className={labelClass}>
                  やることのタイトル
                  <RequiredBadge />
                </label>
                <input
                  id={`${id}-t-title`}
                  type="text"
                  placeholder="例：事前アンケートへの回答"
                  value={value.task.title}
                  onChange={(e) => updateTask({ title: e.target.value })}
                  className={`${inputClass} h-[44px]`}
                />
              </div>

              {/* やることの内容（元HTML は style="min-height:84px"） */}
              <div className="flex min-w-0 flex-col gap-[7px]">
                <label htmlFor={`${id}-t-body`} className={labelClass}>
                  やることの内容
                  <RequiredBadge />
                </label>
                <textarea
                  id={`${id}-t-body`}
                  placeholder="何をしてほしいかを書いてください"
                  value={value.task.body}
                  onChange={(e) => updateTask({ body: e.target.value })}
                  className={`${textareaClass} min-h-[84px]`}
                />
              </div>

              {/* 元: .two-col { grid / 1fr 1fr / gap:16px }（820px 以下は1列） */}
              <div className="grid grid-cols-2 gap-[16px] max-[820px]:grid-cols-1">
                <div className="flex min-w-0 flex-col gap-[7px]">
                  <label htmlFor={`${id}-t-due`} className={labelClass}>
                    提出期限
                    <RequiredBadge />
                  </label>
                  <input
                    id={`${id}-t-due`}
                    type="datetime-local"
                    value={value.task.dueAt}
                    onChange={(e) => updateTask({ dueAt: e.target.value })}
                    className={`${inputClass} h-[44px]`}
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-[7px]">
                  <label htmlFor={`${id}-t-form`} className={labelClass}>
                    提出フォームのリンク
                    <OptionalBadge />
                  </label>
                  <input
                    id={`${id}-t-form`}
                    type="url"
                    placeholder="https://forms.gle/..."
                    value={value.task.formUrl}
                    onChange={(e) => updateTask({ formUrl: e.target.value })}
                    className={`${inputClass} h-[44px]`}
                  />
                </div>
              </div>

              {/* 元: .field-label（gap:8px）> .check-label { inline-flex / gap:8px / 700 / 14px / #17324D }
                     input { 17px / accent:#1683D8 } */}
              <div className={labelClass}>
                <label className="inline-flex cursor-pointer items-center gap-[8px] text-[14px] font-bold text-[#17324D]">
                  <input
                    type="checkbox"
                    checked={value.task.isRequired}
                    onChange={(e) =>
                      updateTask({ isRequired: e.target.checked })
                    }
                    className="size-[17px] cursor-pointer accent-[#1683D8]"
                  />
                  <span>必須のやることにする</span>
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </GroupCreateSection>
  );
}

export default GroupNoticeSection;
