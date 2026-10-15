"use client";

// パンくず（元HTML .breadcrumb と renderBreadcrumb()）。
// いま開いているフォルダの階層を表示し、途中の階層へ戻れるようにする。
//   先頭: タブ名（「グループ」/「アーカイブ」）→ クリックでルートへ（goPath(-1)）
//   以降: 開いてきたフォルダ名。末尾（現在地）はリンクにせずテキスト表示。
// path が空（ルート）のときは何も表示しない（元HTML: path 無しなら '' を返す）。
//
// 元HTML 対応:
//   .breadcrumb        { flex / wrap / gap:6px / 14px / muted / 700 }
//   .breadcrumb button { brand / 700。hover で sky 背景 }
//   .breadcrumb .sep   { disabled 色の "›" }
//   .breadcrumb .current { text 色 / 700（現在地） }

import { findNode } from "@/types/groupTree";
import type { GroupTab, TreeNode } from "@/types/group";

type GroupBreadcrumbProps = {
  // 現在のタブ（ルートのラベルに使う）。
  tab: GroupTab;
  // いま開いているフォルダの id 配列（元HTML state.path）。
  path: string[];
  nodes: TreeNode[];
  // 指定インデックスの階層へ戻る（-1 でルート）。元HTML goPath(i)。
  onNavigate: (index: number) => void;
};

function GroupBreadcrumb({
  tab,
  path,
  nodes,
  onNavigate,
}: GroupBreadcrumbProps) {
  // ルート（path 空）では何も出さない（元HTML: return ''）。
  if (path.length === 0) return null;

  const rootLabel = tab === "groups" ? "グループ" : "アーカイブ";

  return (
    // 元: .breadcrumb（flex / wrap / gap:6px / 14px / muted / 700）
    <nav
      className="text-muted flex min-w-0 flex-wrap items-center gap-[6px] text-[14px] font-semibold"
      aria-label="現在の場所"
    >
      {/* ルート（タブ名）へ戻る */}
      <button
        type="button"
        onClick={() => onNavigate(-1)}
        className="text-brand hover:bg-sky rounded-[6px] px-[4px] py-[2px] text-[14px] font-bold"
      >
        {rootLabel}
      </button>

      {path.map((id, i) => {
        const node = findNode(nodes, id);
        const name = node?.name ?? id;
        const isLast = i === path.length - 1;
        return (
          <span key={id} className="flex items-center gap-[6px]">
            {/* 区切り（元: .sep） */}
            <span className="text-disabled">›</span>
            {isLast ? (
              // 現在地（元: .current。リンクにしない）
              <span className="text-text px-[4px] py-[2px] font-bold">
                {name}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(i)}
                className="text-brand hover:bg-sky rounded-[6px] px-[4px] py-[2px] text-[14px] font-bold"
              >
                {name}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export default GroupBreadcrumb;
