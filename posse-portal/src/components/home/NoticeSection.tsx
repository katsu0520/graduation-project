"use client";

// ホーム画面「あなたへのお知らせ」セクション。
// カード構造（ヘッダー / 左:件数ブロック / 右:一覧）は「やること」(TodoSection) と揃える。
//
// 表示対象: 親から渡される notices のうち「個人宛メンション（type === "mention"）」かつ「未読（!read）」。
//           グループ投稿は「未読のお知らせ」側に出すため、ここには含めない。
// 各行クリックで noticeId を onNoticeClick で親へ渡し、詳細モーダルを開く。
// ホーム画面「お知らせ」セクション。
// カード構造（ヘッダー / 左:件数ブロック / 右:一覧）は「やること」(TodoSection) と揃える。
//
// 表示ルール:
//   - 件数は未読のお知らせ件数
//   - 並びは新しい順（取得時の順のまま）
//
// データは親から notices を受け取り、後で API 差し替えしやすくする（表示専用）。

import Link from "next/link";
import NoticeItem from "@/components/home/NoticeItem";
import type { NoticeListItem } from "@/types/notice";

type NoticeSectionProps = {
  notices: NoticeListItem[];
  // お知らせクリック時の処理（後続 Issue の詳細モーダル接続用）。
  onNoticeClick?: (noticeId: number) => void;
};

// 「すべて見る」リンク先。お知らせ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const NOTICE_LIST_HREF = "#";

function NoticeSection({ notices, onNoticeClick }: NoticeSectionProps) {
  return (
    <section className="border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <h2 className="text-[16px] font-bold">お知らせ</h2>
        </div>
        <Link
          href={NOTICE_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 左に件数ブロック、右にお知らせ一覧（「やること」と同一レイアウト） */}
      <div className="flex gap-[16px]">
        {/* 左: 未読お知らせ件数（元: width:108px / border-right / padding-right:14px） */}
        <div className="border-border flex w-[108px] shrink-0 flex-col justify-start border-r pr-[14px]">
          <span className="text-text text-[28px] leading-none font-extrabold">
            {notices.length}件
          </span>
          <span className="text-muted mt-[6px] text-[12px]">
            未読のお知らせ
          </span>
        </div>

        {/* 右: お知らせ一覧 or 空状態 */}
        <div className="min-w-0 flex-1">
          {notices.length === 0 ? (
            <p className="text-muted flex h-full items-center text-[13px]">
              未読のお知らせはありません
            </p>
          ) : (
            <ul className="flex flex-col">
              {notices.map((notice) => (
                <li key={notice.id}>
                  <NoticeItem notice={notice} onClick={onNoticeClick} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default NoticeSection;
