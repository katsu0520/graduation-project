"use client";

// ホーム画面「未読のお知らせ」セクション。
// カード構造（ヘッダー: アイコン+タイトル+件数バッジ / 右:すべて見る、本文: 未読一覧）を再現。
//
// 表示対象: 親から渡される notices のうち「個人宛メンションではない（type !== "mention"）」
//           かつ「未読（!read）」のもの。グループ投稿の未読お知らせがここに並ぶ。
// 各行クリックで noticeId を onNoticeClick で親へ渡し、詳細モーダルを開く
// （「あなたへのお知らせ」の MentionSection と同じ接続方式）。

import Link from "next/link";
import { SidebarIcon } from "@/components/layout/SidebarIcons";
import Hashtag from "@/components/common/Hashtag";
import type { Notice } from "@/types/notice";

type UnreadNoticeSectionProps = {
  notices: Notice[];
  // お知らせ行クリック時の処理（詳細モーダル接続用）。
  onNoticeClick?: (noticeId: number) => void;
};

// 「すべて見る」リンク先。お知らせ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const NOTICE_LIST_HREF = "#";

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

function UnreadNoticeSection({ notices, onNoticeClick }: UnreadNoticeSectionProps) {
  // 個人宛メンションを除いた未読のお知らせ（グループ投稿の未読）。
  const unread = notices.filter(
    (notice) => notice.type !== "mention" && !notice.read,
  );

  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <SidebarIcon name="bell" className="text-brand size-[20px]" />
          <h2 className="text-[16px] font-bold">未読のお知らせ</h2>
          {/* 未読件数バッジ（水色系。既存トークン bg-sky / text-brand を使用） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {unread.length}件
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
      {unread.length === 0 ? (
        <p className="text-muted text-[13px]">未読のお知らせはありません</p>
      ) : (
        <div className="flex flex-col">
          {unread.map((notice, index) => (
            <div
              key={notice.id}
              // 最後の行以外は下線を引く（元HTML の feed-row:last-child 相当）
              className={
                index < unread.length - 1 ? "border-border border-b" : ""
              }
            >
              <button
                type="button"
                onClick={() => onNoticeClick?.(notice.id)}
                className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
              >
                {/* 左の赤い未読丸 */}
                <span className="bg-red size-[8px] shrink-0 rounded-full" />
                {/* グループ名のハッシュタグ */}
                <Hashtag label={notice.groupName} />
                {/* タイトル（1行省略） */}
                <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
                  {notice.title}
                </span>
                {/* 受信日時（折り返さない） */}
                <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
                  {notice.displayTime}
                </span>
                <span className="text-muted">
                  <ChevronRightIcon />
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default UnreadNoticeSection;
