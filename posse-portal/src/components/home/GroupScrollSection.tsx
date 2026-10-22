"use client";

// SP（lg 未満）専用の「グループ」セクション（横スクロール版）。
// 元SP見本HTML の .g-row（タイルを横並びにして横スクロール）を再現する。
// PC では GroupSection（3 列グリッド）を使うため、このコンポーネントは SP 表示専用。

import Link from "next/link";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { GroupListItem } from "@/types/group";

type GroupScrollSectionProps = {
  groups: GroupListItem[];
};

// 「すべて見る」/詳細リンク先。グループ一覧・詳細ページは未作成のためプレースホルダ。
const GROUP_LIST_HREF = "/group";

function GroupScrollSection({ groups }: GroupScrollSectionProps) {
  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[10px] overflow-hidden rounded-[16px] border bg-white p-[14px]">
      {/* ヘッダー: 左にタイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <h2 className="text-[15px] font-bold">グループ</h2>
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {groups.length}件
          </span>
        </div>
        <Link
          href={GROUP_LIST_HREF}
          className="text-brand text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 横スクロール。カードの外側 padding を打ち消して端まで並べる（-mx + px）。 */}
      {groups.length === 0 ? (
        <p className="text-muted text-[13px]">
          参加しているグループはありません
        </p>
      ) : (
        <div className="-mx-[14px] flex [scrollbar-width:none] items-stretch gap-[8px] overflow-x-auto px-[14px] pt-[2px] pb-[2px] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {groups.map((group) => (
            <Link
              key={group.id}
              href={`/group/${group.id}`}
              className="border-border active:border-brand flex w-[84px] shrink-0 flex-col items-center gap-[6px] rounded-[12px] border px-[6px] py-[12px] text-center"
            >
              {/* アイコン: タイル上部に固定（justify-center をやめたため全タイルで縦位置が揃う） */}
              <span
                className="size-[25px] shrink-0 rounded-[6px]"
                style={{
                  background: GROUP_CATEGORY_COLOR[group.category].background,
                }}
                aria-hidden="true"
              />
              {/* グループ名領域: 2行分の高さを固定確保し、全タイルの高さ・アイコン位置を揃える。
                  内側の span を line-clamp-2 で折り返し最大2行省略（はみ出し防止）。 */}
              <span className="flex min-h-[2.6em] w-full items-start justify-center">
                <span className="text-text line-clamp-2 text-[12px] leading-[1.3] font-bold break-words">
                  {group.hashtag}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default GroupScrollSection;
