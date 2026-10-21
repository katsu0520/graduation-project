// ホーム画面右カラム「グループ」セクション。
// 親から参加グループを受け取る(getGroups)。
// カード構造（ヘッダー: タイトル+件数バッジ / 右:すべて見る、本文: 3列グリッド）を再現。
// タイルのリンク先（/groups/[groupId] 想定）は未作成のため既存セクション同様 "#"。

import Link from "next/link";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { GroupListItem } from "@/types/group";

type GroupSectionProps = {
  groups: GroupListItem[];
};

// 「すべて見る」リンク先（グループ一覧ページ）。
const GROUP_LIST_HREF = "/group";

// タイル共通クラス（縦並び中央揃え / 薄border / 角丸 / hover でブランド色border＋shadow）。
const TILE_CLASS =
  "border-border hover:border-brand hover:shadow-sky flex h-full flex-col items-center justify-center gap-[8px] rounded-[12px] border px-[8px] py-[16px] text-center transition";

function GroupSection({ groups }: GroupSectionProps) {
  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[10px] overflow-hidden rounded-[16px] border bg-white p-[14px] lg:gap-[16px] lg:p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <h2 className="text-[15px] font-bold lg:text-[16px]">グループ</h2>
          {/* 件数バッジ（水色系。既存トークン bg-sky / text-brand を使用） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {groups.length}件
          </span>
        </div>
        <Link
          href={GROUP_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 
          - grid-cols-3 固定なので件数が少なくても多くても崩れず、行が自動で増える。
          - auto-rows-fr + タイル h-full で、名前が改行して高さが変わっても行内のタイル高さが揃う。 */}
      {groups.length === 0 ? (
        <p className="text-muted text-[13px]">
          参加しているグループはありません
        </p>
      ) : (
        <div className="grid auto-rows-fr grid-cols-3 gap-[12px]">
          {groups.map((group) => (
            <Link
              key={group.id}
              href={`/group/${group.id}`}
              className={TILE_CLASS}
            >
              {/* アイコン（画像が無いため color プレースホルダ。約25px 相当の四角＝HTML .icon-slot.s-25 は border-radius:0） */}
              <span
                className="size-[25px] shrink-0 rounded-none"
                style={{
                  background: GROUP_CATEGORY_COLOR[group.category].background,
                }}
                aria-hidden="true"
              />
              {/* グループ名（長名は1行省略せず改行して全文表示する） */}
              <span className="text-text w-full text-[13px] leading-tight font-bold break-words">
                {group.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default GroupSection;
