"use client";

// 「今週のおすすめ」カード（元HTML buildNotice の4枚目 #rec-section + toggleRec / setWeeks / renderRec）。
//   トグルで ON のとき、掲載期間（1週間 / 2週間 / 日付を選ぶ）を選び、掲載最終日を表示する。
//   個人宛（DM）のときは「おすすめ」に載せられないため、カードを無効化し注記を出す（元HTML setMode('dm')）。
//
// 入力値（enabled/weeks/date）と各変更は親（OutboxNoticeForm）が管理する。
// 表示用の掲載最終日計算は lib/outboxDate の recUntil を使う。

import { useId } from "react";
import { fmtMD, NOW, recUntil, ymd, type RecWeeks } from "@/lib/outboxDate";

type OutboxRecommendCardProps = {
  // DM モードか（true なら無効化 + 注記）。
  isDm: boolean;
  hasRole: boolean;
  enabled: boolean;
  weeks: RecWeeks;
  // 'date' のときの掲載最終日（YYYY-MM-DD）。
  date: string;
  onToggle: (on: boolean) => void;
  onWeeksChange: (weeks: RecWeeks) => void;
  onDateChange: (date: string) => void;
  // 掲載最終日の未入力エラー（N5）。
  dateError?: boolean;
};

// 星アイコン（元HTML I.star）。
function StarIcon() {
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
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </svg>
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
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <label className="text-text flex w-fit cursor-pointer items-center gap-[10px] text-[14.5px] font-bold">
      <input
        type="checkbox"
        className="peer absolute h-0 w-0 opacity-0"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="bg-border peer-checked:bg-brand peer-focus-visible:outline-brand relative h-[24px] w-[42px] shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-[3px] after:left-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgba(0,0,0,0.2)] after:transition-transform peer-checked:after:translate-x-[18px]" />
      <span>{label}</span>
    </label>
  );
}

// 期間セグメント定義（元HTML #rec-seg）。
const WEEK_OPTIONS: { v: RecWeeks; label: string }[] = [
  { v: 1, label: "1週間" },
  { v: 2, label: "2週間" },
  { v: "date", label: "日付を選ぶ" },
];

function OutboxRecommendCard({
  isDm,
  hasRole,
  enabled,
  weeks,
  date,
  onToggle,
  onWeeksChange,
  onDateChange,
  dateError = false,
}: OutboxRecommendCardProps) {
  const dateId = useId();

  const disabled = isDm || !hasRole;

  // 掲載最終日（元HTML recUntil）。
  const until = recUntil(weeks, date);

  // 掲載期間の案内文（元HTML renderRec）。
  const renderRecLine = () => {
    if (weeks === "date") {
      return until ? (
        <>
          <span className="text-brand font-bold">{fmtMD(until)} まで</span>
          掲載されます（その日の終わりまで）。
        </>
      ) : (
        "掲載する最終日を選んでください。"
      );
    }
    return (
      <>
        発信した日から <b>{weeks}週間</b>、
        <span className="text-brand font-bold">
          {until ? fmtMD(until) : ""} まで
        </span>
        掲載されます。
      </>
    );
  };

  return (
    // 元: #rec-section（.card-section）
    <section className="border-border bg-card flex min-w-0 flex-col gap-[14px] overflow-hidden rounded-[16px] border p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <StarIcon />
        今週のおすすめ
        <OptionalChip />
      </div>
      <div className="text-muted text-[13.5px] leading-[1.7]">
        特に見てほしいお知らせを、ホーム画面の「今週のおすすめ」に期間限定で載せられます。
      </div>

      {/* DM のときは無効化（元: .rec-disabled opacity + pointer-events none） */}
      <div className={disabled ? "pointer-events-none opacity-55" : ""}>
        <Switch
          checked={enabled && !isDm}
          disabled={isDm}
          onChange={onToggle}
          label="ホーム画面の「今週のおすすめ」に載せる"
        />

        {/* ON のときだけ掲載期間（元: #rec-box hidden 制御） */}
        {enabled && !disabled && (
          <div className="border-border mt-[14px] flex flex-col gap-[12px] rounded-[12px] border bg-[#FBFDFF] px-[16px] py-[14px]">
            <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
              掲載する期間
              <span className="text-red inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold">
                必須
              </span>
            </div>
            {/* 期間セグメント（元: #rec-seg） */}
            <div className="bg-mist inline-flex flex-wrap gap-[4px] self-start rounded-[12px] p-[4px]">
              {WEEK_OPTIONS.map((o) => {
                const active = weeks === o.v;
                return (
                  <button
                    key={String(o.v)}
                    type="button"
                    onClick={() => onWeeksChange(o.v)}
                    className={`cursor-pointer rounded-[9px] px-[18px] py-[9px] text-[14px] font-bold ${
                      active
                        ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                        : "text-muted hover:text-brand bg-transparent"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>

            {/* 日付指定（元: #f-recdate hidden 制御） */}
            {weeks === "date" && (
              <div className="flex max-w-[260px] flex-col gap-[7px]">
                <input
                  id={dateId}
                  type="date"
                  aria-label="掲載する最終日"
                  min={ymd(NOW)}
                  value={date}
                  onChange={(e) => onDateChange(e.target.value)}
                  className={`text-text focus:border-brand h-[44px] w-full rounded-[12px] border bg-white px-[14px] text-[15px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none ${
                    dateError
                      ? "border-red shadow-[0_0_0_3px_rgba(240,91,104,0.10)]"
                      : "border-border"
                  }`}
                />
                {dateError && (
                  <div className="text-red text-[12.5px] font-bold">
                    今日以降の日付を選んでください
                  </div>
                )}
              </div>
            )}

            {/* 掲載期間の案内（元: #rec-line） */}
            <div className="text-body-text flex flex-wrap items-center gap-[12px] text-[14px]">
              {renderRecLine()}
            </div>
          </div>
        )}
      </div>

      {/* DM のときの注記（元: #rec-dm-note） */}
      {isDm && (
        <div className="text-muted text-[13.5px] leading-[1.7]">
          個人宛（DM）のお知らせは、「今週のおすすめ」には載せられません。
        </div>
      )}
    </section>
  );
}

export default OutboxRecommendCard;
