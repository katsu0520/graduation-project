// ホーム画面「未読のお知らせ」セクション。
// カード構造（ヘッダー: アイコン+タイトル+件数バッジ / 右:すべて見る、本文: 未読一覧）を再現。
//
// ※ 現状は .ts のダミーデータではなく、未読お知らせを div に直書きしている。
//   バックエンド接続時に、この直書き部分を notices データ由来の一覧へ差し替える想定。
//
// タグは最大15文字想定。見切れないよう固定幅ではなく内容幅（w-fit）で表示し、
// min-width だけ確保してタイトル開始位置がある程度揃うようにする（省略・クリップはしない）。

"use client";

import Link from "next/link";
import { SidebarIcon } from "@/components/layout/SidebarIcons";

type UnreadNoticeSectionProps = {
  // お知らせ行クリック時の処理（詳細モーダル接続用）。クリックされた行のタイトルを渡す。
  onNoticeClick?: (title: string) => void;
};

// 「すべて見る」リンク先。お知らせ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const NOTICE_LIST_HREF = "#";

// タグ共通クラス。w-fit + min-w で「見切れず・位置はある程度揃う」を両立。
// whitespace-nowrap で折り返さず、クリップ(overflow/ellipsis)はしないので15文字でも全表示される。
const TAG_BASE =
  "inline-flex w-fit min-w-[92px] shrink-0 items-center justify-center rounded-[6px] px-[8px] py-[2px] text-[11px] font-bold whitespace-nowrap";

// 右向き矢印（元HTML の "›" / chevron-right 相当。プロジェクトは inline SVG 方式）。
function ChevronRightIcon() {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[16px] shrink-0"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function UnreadNoticeSection({ onNoticeClick }: UnreadNoticeSectionProps) {
  return (
    <section className="border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <SidebarIcon name="bell" className="text-brand size-[20px]" />
          <h2 className="text-[16px] font-bold">未読のお知らせ</h2>
          {/* 未読件数バッジ（水色系。既存トークン bg-sky / text-brand を使用） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            4件
          </span>
        </div>
        <Link
          href={NOTICE_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 未読一覧（div に直書き。新しいものが上） */}
      <div className="flex flex-col">
        {/* 1件目: 10/5 MU */}
        <div className="border-border border-b">
          <button
            type="button"
            onClick={() => onNoticeClick?.("10/5 MU")}
            className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
          >
            <span className="bg-red size-[8px] shrink-0 rounded-full" />
            <span className={`bg-purple/15 text-purple ${TAG_BASE}`}>
              #MU③2026春
            </span>
            <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
              10/5 MU
            </span>
            <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
              今日10:24
            </span>
            <span className="text-muted">
              <ChevronRightIcon />
            </span>
          </button>
        </div>

        {/* 2件目: 横もく参加日のフォーム回答して下さい */}
        <div className="border-border border-b">
          <button
            type="button"
            onClick={() => onNoticeClick?.("横もく参加日のフォーム回答して下さい")}
            className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
          >
            <span className="bg-red size-[8px] shrink-0 rounded-full" />
            <span className={`bg-sky text-brand ${TAG_BASE}`}>
              #横もく2026春
            </span>
            <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
              横もく参加日のフォーム回答して下さい
            </span>
            <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
              昨日
            </span>
            <span className="text-muted">
              <ChevronRightIcon />
            </span>
          </button>
        </div>

        {/* 3件目: 夏デラ集金のお知らせ */}
        <div className="border-border border-b">
          <button
            type="button"
            onClick={() => onNoticeClick?.("夏デラ集金のお知らせ")}
            className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
          >
            <span className="bg-red size-[8px] shrink-0 rounded-full" />
            <span className={`bg-green/15 text-green ${TAG_BASE}`}>
              #夏のDX③2026
            </span>
            <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
              夏デラ集金のお知らせ
            </span>
            <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
              08/28
            </span>
            <span className="text-muted">
              <ChevronRightIcon />
            </span>
          </button>
        </div>

        {/* 4件目: JOB交流会（最後の行は下線なし） */}
        <div>
          <button
            type="button"
            onClick={() => onNoticeClick?.("JOB交流会")}
            className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
          >
            <span className="bg-red size-[8px] shrink-0 rounded-full" />
            <span className={`bg-amber/15 text-amber ${TAG_BASE}`}>
              #JOB交流会2026春
            </span>
            <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
              JOB交流会
            </span>
            <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
              08/18
            </span>
            <span className="text-muted">
              <ChevronRightIcon />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default UnreadNoticeSection;
