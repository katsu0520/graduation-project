"use client";
"use client";

// グループ詳細「グループについて」セクション（元HTML .about-card / .about-body 一式）。
// 見出しクリックで開閉。閉じているときはタイトルとメンバー人数だけ表示する。
//
// 元HTML 対応:
//   .section-title { flex / gap:8px / 17px / 800 / info アイコン(brand) }
//   .about-body    { flex / gap:32px / items-start / flex-wrap / padding:0 }
//   .about-main    { flex:1 / min-w:280px }
//   .about-desc    { mt:10px / 14.5px / line-height:1.9 / body-text }
//   .about-side    { w:280px / shrink:0 / flex-col / gap:10px }
//   .meta-line     { flex / gap:8px / 13.5px / 700 / body-text。先頭 16px アイコン(brand)。.k は muted }
//   .btn-outline   { 白地 / border / brand文字 / 700 / 14px / radius:10px。hover で sky 背景 }

import { useState } from "react";
import type { GroupDetail } from "@/types/group";

// 情報アイコン（元HTML ICON.info）。
function InfoIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

// 人アイコン（元HTML ICON.users）。meta-line / ボタン用（16px）。
function UsersIcon() {
  return (
    <svg
      className="text-brand h-[16px] w-[16px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

// カレンダーアイコン（元HTML ICON.cal）。
function CalIcon() {
  return (
    <svg
      className="text-brand h-[16px] w-[16px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

type GroupDetailAboutProps = {
  group: GroupDetail;
  // 「メンバー一覧を見る」押下時に呼ぶ（D2 で実装するモーダルを開く）。
  onOpenMembers?: () => void;
};

// 開閉シェブロン（開いているとき下向き）。
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`text-muted h-[18px] w-[18px] shrink-0 transition-transform ${
        open ? "rotate-180" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function GroupDetailAbout({ group, onOpenMembers }: GroupDetailAboutProps) {
  // 既定は閉じた状態。閉じているときはタイトル＋メンバー人数だけ見える。
  const [open, setOpen] = useState(false);
  const memberCount = group.groupMembers.length;

  return (
    <div className="flex flex-col">
      {/* 見出し（トグル）。閉じているときは右にメンバー人数を表示 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="text-text flex w-full items-center gap-[7px] text-[15px] font-bold lg:gap-[8px] lg:text-[17px] lg:font-extrabold"
      >
        <InfoIcon />
        <span>グループについて</span>
        {!open && (
          <span className="text-muted ml-auto text-[12px] font-semibold lg:text-[13px]">
            {memberCount}人
          </span>
        )}
        <span className={open ? "ml-auto" : "ml-[8px]"}>
          <ChevronIcon open={open} />
        </span>
      </button>

      {/* 本文（開いているときのみ）。説明＋メタ＋メンバー一覧ボタン */}
      {open && (
        <div className="mt-[10px] flex flex-col gap-[14px] lg:flex-row lg:flex-wrap lg:items-start lg:gap-[32px]">
          {/* 左: 説明文 */}
          <div className="min-w-0 flex-1 lg:min-w-[280px]">
            <p className="text-body-text text-[13px] leading-[1.8] whitespace-pre-line lg:text-[14.5px] lg:leading-[1.9]">
              {group.description}
            </p>
          </div>

          {/* 右: メタ情報 + メンバー一覧ボタン */}
          <div className="flex w-full flex-col gap-[10px] md:w-[280px] md:shrink-0">
            {/* メンバー人数 */}
            <div className="text-body-text flex items-center gap-[8px] text-[13.5px] font-semibold">
              <UsersIcon />
              <span className="text-muted">メンバー</span>
              {memberCount}人
            </div>
            {/* 活動期間 */}
            <div className="text-body-text flex items-center gap-[8px] text-[13.5px] font-semibold">
              <CalIcon />
              <span className="text-muted">期間</span>
              {group.startsOn.replaceAll("-", "/")} 〜{" "}
              {group.endsOn.replaceAll("-", "/")}
            </div>
            {/* メンバー一覧を見る（D2 でモーダルを開く。元 .btn-outline） */}
            <button
              type="button"
              onClick={onOpenMembers}
              className="border-border text-brand hover:bg-sky mt-[6px] inline-flex items-center justify-center gap-[8px] rounded-[10px] border bg-white px-[16px] py-[10px] text-[14px] font-bold transition-colors"
            >
              <UsersIcon />
              メンバー一覧を見る
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupDetailAbout;
