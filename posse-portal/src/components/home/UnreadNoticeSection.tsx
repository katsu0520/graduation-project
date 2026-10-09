// ホーム画面「未読のお知らせ」セクション。
// カード構造（ヘッダー: タイトル+件数バッジ / 右:すべて見る、本文: 未読一覧）を再現。
// 親から未読のお知らせを受け取る（getUnreadNotices）。
// タグは最大15文字想定。見切れないよう固定幅ではなく内容幅（w-fit）で表示し、
// min-width だけ確保してタイトル開始位置がある程度揃うようにする（省略・クリップはしない）。

"use client";

import Link from "next/link";
import { formatRelativeDateTime } from "@/lib/formatDate";
import type { NoticeListItem } from "@/types/notice";

type UnreadNoticeSectionProps = {
  // お知らせ行クリック時の処理（詳細モーダル接続用）。クリックされた行のタイトルを渡す。
  onNoticeClick?: (noticeId: number) => void;
  notices: NoticeListItem[];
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

function UnreadNoticeSection({
  notices,
  onNoticeClick,
}: UnreadNoticeSectionProps) {
  return (
    <section className="border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <h2 className="text-[16px] font-bold">未読のお知らせ</h2>
          {/* 未読件数バッジ（水色系。既存トークン bg-sky / text-brand を使用） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {notices.length}件
          </span>
        </div>
        <Link
          href={NOTICE_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 未読一覧 or 空状態 */}
      {notices.length === 0 ? (
        <p className="text-muted text-[13px]">未読のお知らせはありません</p>
      ) : (
        <ul className="divide-border flex flex-col divide-y">
          {notices.map((notice) => (
            <li key={notice.id}>
              <button
                type="button"
                onClick={() => onNoticeClick?.(notice.id)}
                className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
              >
                <span className="bg-red size-[8px] shrink-0 rounded-full" />
                <span className={`bg-purple/15 text-purple ${TAG_BASE}`}>
                  #{notice.groupName}
                </span>
                <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
                  {notice.title}
                </span>
                <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
                  {formatRelativeDateTime(notice.publishedAt)}
                </span>
                <span className="text-muted">
                  <ChevronRightIcon />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default UnreadNoticeSection;
