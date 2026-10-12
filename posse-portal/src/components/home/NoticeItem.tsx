"use client";

// 「お知らせ」セクションのお知らせ1行。
// 左の赤い未読丸 + タイトル（1行省略）+ 受信日時。表示専用。
// 行レイアウトは「やること」の TodoItem と揃える（丸・タイトル省略・日時折返し無し）。
// クリックは noticeId を onClick で外へ委譲する（詳細モーダル接続用）。

import { formatRelativeDateTime } from "@/lib/formatDate";
import type { NoticeListItem } from "@/types/notice";

type NoticeItemProps = {
  notice: NoticeListItem;
  onClick?: (noticeId: number) => void;
};

function NoticeItem({ notice, onClick }: NoticeItemProps) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(notice.id)}
      className="hover:bg-mist flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[8px] text-left transition-colors duration-150"
    >
      {/* 左の赤い未読丸（元: 8px 円 / red。既存カラートークン bg-red を使用） */}
      <span className="bg-red size-[8px] shrink-0 rounded-full" />

      {/* タイトル（1行省略。日時に押し出されないよう min-w-0） */}
      <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-medium text-ellipsis whitespace-nowrap">
        {notice.title}
      </span>

      {/* 投稿日時（折り返さない）。ダミーデータの表示文字列をそのまま使用。 */}
      <span className="text-muted shrink-0 text-[12px] whitespace-nowrap">
        {formatRelativeDateTime(notice.publishedAt)}
      </span>
    </button>
  );
}

export default NoticeItem;
