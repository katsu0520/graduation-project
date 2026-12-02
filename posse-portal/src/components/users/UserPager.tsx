"use client";

// ユーザー一覧のページ送り（元HTML の .pager）。
// 「A–B 人目（全 N 人）」、ページ番号、前へ／次へを表示する。0 件のときは何も出さない。

import { buildUserPageItems } from "@/lib/userSort";

type UserPagerProps = {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
};

const chevronProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "size-[16px]",
};

// 元: .pg（min-w:34 / h:34 / px:8 / radius:8 / 13.5px 700）
const pgBase =
  "inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-[8px] border px-[8px] text-[13.5px] font-bold";

function UserPager({
  currentPage,
  pageSize,
  totalCount,
  onPageChange,
}: UserPagerProps) {
  if (totalCount === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalCount);

  return (
    // 元: .pager（flex / between / gap:12 / wrap）
    <div className="flex flex-wrap items-center justify-between gap-[12px]">
      <span className="text-muted text-[13.5px] font-semibold">
        {from}–{to} 人目（全 {totalCount} 人）
      </span>
      <nav aria-label="ページ送り" className="flex items-center gap-[4px]">
        <button
          type="button"
          aria-label="前のページ"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className={`${pgBase} text-text hover:enabled:bg-mist disabled:text-disabled cursor-pointer border-transparent bg-transparent disabled:cursor-default`}
        >
          <svg {...chevronProps}>
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        {buildUserPageItems(currentPage, totalPages).map((item, i) =>
          item === "…" ? (
            <span key={`gap-${i}`} className="text-muted px-[4px]">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === currentPage ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={`${pgBase} cursor-pointer ${
                item === currentPage
                  ? "bg-sky text-brand border-[#CFE6F8]"
                  : "text-text hover:bg-mist border-transparent bg-transparent"
              }`}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="次のページ"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className={`${pgBase} text-text hover:enabled:bg-mist disabled:text-disabled cursor-pointer border-transparent bg-transparent disabled:cursor-default`}
        >
          <svg {...chevronProps}>
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </nav>
    </div>
  );
}

export default UserPager;
