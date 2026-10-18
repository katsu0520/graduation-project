// ホーム画面右カラム「グループ」セクション。
// カード構造（ヘッダー: アイコン+タイトル+件数バッジ / 右:すべて見る、本文: 3列グリッド）を再現。
//
// ※ 現状は .ts のダミーデータではなく、参加グループを div に直書きしている。
//   バックエンド接続時に、この直書き部分を groups データ由来の一覧へ差し替える想定。
//   タイルのリンク先（/groups/[groupId] 想定）は未作成のため既存セクション同様 "#"。

import Link from "next/link";
import { SidebarIcon } from "@/components/layout/SidebarIcons";

// 「すべて見る」リンク先。グループ一覧ページは未作成のため既存ルーティング同様プレースホルダ。
const GROUP_LIST_HREF = "#";

// グループ詳細リンク先。詳細ルート未作成のためプレースホルダ。
const GROUP_DETAIL_HREF = "#";

// アイコン（画像が無いため color プレースホルダ）の既定色。
const GROUP_ICON_COLOR = "#BFE7FA";

// タイル共通クラス（縦並び中央揃え / 薄border / 角丸 / hover でブランド色border＋shadow）。
const TILE_CLASS =
  "border-border hover:border-brand hover:shadow-sky flex h-full flex-col items-center justify-center gap-[8px] rounded-[12px] border px-[8px] py-[16px] text-center transition";

// 直書きする参加グループ名（新デザインの表示順）。
const groupNames = [
  "MU①2026前期",
  "横もく2026前期",
  "POSSE①",
  "夏のDX①2026",
  "夏ハ2026_全体",
  "夏ハ2026_team1A",
  "job交流会",
  "HarborS",
  "その他",
];

function GroupSection() {
  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル+件数バッジ、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <SidebarIcon name="folder" className="text-brand size-[20px]" />
          <h2 className="text-[16px] font-bold">グループ</h2>
          {/* 件数バッジ（水色系。既存トークン bg-sky / text-brand を使用） */}
          <span className="bg-sky text-brand inline-flex items-center rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold">
            {groupNames.length}件
          </span>
        </div>
        <Link
          href={GROUP_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 3列グリッド（div に直書き）。
          - grid-cols-3 固定なので件数が少なくても多くても崩れず、行が自動で増える。
          - auto-rows-fr + タイル h-full で、名前が改行して高さが変わっても行内のタイル高さが揃う。 */}
      {groupNames.length === 0 ? (
        <p className="text-muted text-[13px]">参加しているグループはありません</p>
      ) : (
        <div className="grid auto-rows-fr grid-cols-3 gap-[12px]">
          {groupNames.map((name) => (
            <Link key={name} href={GROUP_DETAIL_HREF} className={TILE_CLASS}>
              {/* アイコン（画像が無いため color プレースホルダ。約25px 相当の四角＝HTML .icon-slot.s-25 は border-radius:0） */}
              <span
                className="size-[25px] shrink-0 rounded-none"
                style={{ background: GROUP_ICON_COLOR }}
                aria-hidden="true"
              />
              {/* グループ名（長名は1行省略せず改行して全文表示する） */}
              <span className="text-text w-full text-[13px] leading-tight font-bold break-words">
                {name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default GroupSection;
