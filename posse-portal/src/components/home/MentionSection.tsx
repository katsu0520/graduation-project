// ホーム画面「あなたへのお知らせ」セクション。
// カード構造（ヘッダー / 左:件数ブロック / 右:一覧）は「やること」(TodoSection) と揃える。
//
// 表示ルール:
//   - type === "mention" かつ未読(!read)のお知らせのみ対象
//   - 件数はその未読メンション件数
//   - 並びはデータ配列の順のまま（追加の sort はしない）
//   - 0件時は「新しいメンションはありません」
//
// データは親から notices を受け取り、後で API 差し替えしやすくする（表示専用）。

import Link from "next/link";
import { SidebarIcon } from "@/components/layout/SidebarIcons";
import MentionItem from "@/components/home/MentionItem";
import type { Notice } from "@/types/notice";

type MentionSectionProps = {
  notices: Notice[];
  // メンションクリック時の処理（後続 Issue の詳細モーダル接続用）。
  onNoticeClick?: (noticeId: number) => void;
};

// 「すべて見る」リンク先。お知らせ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const NOTICE_LIST_HREF = "#";

function MentionSection({ notices, onNoticeClick }: MentionSectionProps) {
  // type === "mention" かつ未読のみ抽出。順序は配列のまま。
  const mentions = notices.filter(
    (notice) => notice.type === "mention" && !notice.read,
  );

  return (
    <section className="border-border flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <SidebarIcon name="bell" className="text-brand size-[20px]" />
          <h2 className="text-[16px] font-bold">あなたへのお知らせ</h2>
        </div>
        <Link
          href={NOTICE_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 左に件数ブロック、右にメンション一覧（「やること」と同一レイアウト） */}
      <div className="flex gap-[16px]">
        {/* 左: 未読メンション件数（元: width:108px / border-right / padding-right:14px） */}
        <div className="border-border flex w-[108px] shrink-0 flex-col justify-start border-r pr-[14px]">
          <span className="text-text text-[28px] leading-none font-extrabold">
            {mentions.length}件
          </span>
          <span className="text-muted mt-[6px] text-[12px]">メンションあり</span>
        </div>

        {/* 右: メンション一覧 or 空状態 */}
        <div className="min-w-0 flex-1">
          {mentions.length === 0 ? (
            <p className="text-muted flex h-full items-center text-[13px]">
              新しいメンションはありません
            </p>
          ) : (
            <ul className="flex flex-col">
              {mentions.map((notice) => (
                <li key={notice.id}>
                  <MentionItem notice={notice} onClick={onNoticeClick} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default MentionSection;
