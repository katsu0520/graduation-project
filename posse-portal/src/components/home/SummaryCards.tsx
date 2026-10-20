"use client";

// SP（lg 未満）専用の件数サマリ 3 枚（やること / DM / 未読のお知らせ）。
// 元SP見本HTML の .sum3 / .sumc を Next.js + Tailwind で再現する。
// クリックすると対応するセクション（id 指定）へスムーススクロールする。
// PC では HomeView 側で lg:hidden にするため、このコンポーネントは SP 表示専用。

type SummaryCardsProps = {
  todoCount: number;
  dmCount: number;
  unreadCount: number;
};

const iconBaseProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function SummaryCard({
  label,
  count,
  targetId,
  children,
}: {
  label: string;
  count: number;
  targetId: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => scrollToSection(targetId)}
      className="border-border shadow-sky active:bg-page grid min-w-0 grid-cols-[auto_1fr] items-center gap-x-[6px] gap-y-[2px] rounded-[16px] border bg-white p-[8px] text-left"
      style={{ gridTemplateAreas: '"i n" "l l"' }}
    >
      <span
        className="bg-sky text-brand flex size-[30px] items-center justify-center rounded-full"
        style={{ gridArea: "i" }}
      >
        {children}
      </span>
      <span
        className="text-brand-deep justify-self-end text-[22px] leading-none font-extrabold"
        style={{ gridArea: "n" }}
      >
        {count}
        <small className="text-muted ml-[2px] text-[13px] font-bold">件</small>
      </span>
      <span
        className="text-brand-deep text-[12px] leading-tight font-bold whitespace-nowrap"
        style={{ gridArea: "l" }}
      >
        {label}
      </span>
    </button>
  );
}

function SummaryCards({ todoCount, dmCount, unreadCount }: SummaryCardsProps) {
  return (
    <section aria-label="件数" className="grid grid-cols-3 gap-[8px]">
      <SummaryCard label="やること" count={todoCount} targetId="sec-todo">
        <svg {...iconBaseProps} aria-hidden="true">
          <path d="M21.801 10A10 10 0 1 1 17 3.335" />
          <path d="m9 11 3 3L22 4" />
        </svg>
      </SummaryCard>
      <SummaryCard label="DM" count={dmCount} targetId="sec-dm">
        <svg {...iconBaseProps} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
        </svg>
      </SummaryCard>
      <SummaryCard
        label="未読のお知らせ"
        count={unreadCount}
        targetId="sec-unread"
      >
        <svg {...iconBaseProps} aria-hidden="true">
          <path d="M10.268 21a2 2 0 0 0 3.464 0" />
          <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
        </svg>
      </SummaryCard>
    </section>
  );
}

export default SummaryCards;
