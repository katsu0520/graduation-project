"use client";

// グループ作成タブの「グループの格納先フォルダ」カード（元HTML buildPage の2枚目 .card-section）。
//   フォルダ名で探す／すべて開く・閉じる／階層の開閉／最上位ごとのまとめて開閉／1つ選ぶ／選んだパスの表示
// 選んだフォルダ（folderId）は親（GroupCreateForm）が持つ。開閉状態と検索語はこのカード内で持つ。
// 入力チェックとエラー表示は Issue6 で追加する。
//
// 元HTML（後勝ちの上書き適用後の最終値）:
//   .tree-box    { border:1px solid #E3EDF4 / radius:12px / bg:#fff / overflow:hidden }
//   .tree-top    { flex / items-center / gap:12px / wrap / padding:12px 14px / border-bottom:1px solid #E3EDF4 / bg:#FBFDFF }
//   .tree-scroll { max-h:340px / overflow:auto / padding:8px 8px 10px }
//   .tree-ul .tree-ul { margin-left:18px / padding-left:8px / border-left:1px solid #E3EDF4 }
//   .tree-row    { flex / items-center / gap:4px / radius:8px / relative }
//   .tree-chev   { 24x28 / #718096 / radius:6px } :hover { bg:#EAF5FB / #1683D8 } svg { 14px / rotate(90deg) when open }
//   .tree-pick   { flex:1 / gap:8px / 14.5px / 600 / #334155 / padding:6px 10px / radius:8px } svg { 16px / #AAB7C4 }
//                :hover { bg:#F5FAFE }  .selected { bg:#E3F3FD / #1683D8 / 800 / svg #1683D8 }
//   mark         { bg:#FFF3C4 / color:inherit / radius:3px }
//   最上位の li  { border:1px solid transparent / radius:12px / margin-bottom:4px / padding:2px 4px 4px }
//                .open { border:#E3EDF4 / bg:#FAFDFF }
//   最上位の pick { 16px / 800 / #173B63 / svg #1683D8 18px } .open { #1683D8 } .selected { bg:#BFE7FA }

import { useState, type ReactNode } from "react";
import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import {
  FieldError,
  errorBorderClass,
} from "@/components/groupCreate/formParts";
import { SectionIcon } from "@/components/groupCreate/icons";
import {
  foldersWithChildren,
  type FolderTree,
  type FolderTreeNode,
} from "@/lib/folderTree";

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// 元HTML I.chev
function ChevIcon({ open }: { open: boolean }) {
  return (
    <svg
      {...svgProps}
      strokeWidth={2.4}
      className={`size-[14px] transition-transform duration-150 ${open ? "rotate-90" : ""}`}
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

// 元HTML I.folderS
function FolderIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps} strokeWidth={2} className={`shrink-0 ${className}`}>
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  );
}

// 元HTML FOLD_OPEN / FOLD_CLOSE（すべて開く／すべて閉じる）
function FoldIcon({
  allOpen,
  className,
}: {
  allOpen: boolean;
  className: string;
}) {
  return (
    <svg {...svgProps} strokeWidth={2.2} className={className}>
      {allOpen ? (
        <>
          <path d="m7 20 5-5 5 5" />
          <path d="m7 4 5 5 5-5" />
        </>
      ) : (
        <>
          <path d="m7 15 5 5 5-5" />
          <path d="m7 9 5-5 5 5" />
        </>
      )}
    </svg>
  );
}

// 元HTML I.info（.tree-help svg { 14px / #1683D8 / margin-top:3px }）
function InfoIcon() {
  return (
    <svg
      {...svgProps}
      strokeWidth={2}
      className="mt-[3px] size-[14px] shrink-0 text-[#1683D8]"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

// 検索語に一致した部分を <mark> で囲む（大文字・小文字は区別しない）。
function highlight(name: string, query: string): ReactNode {
  if (!query) return name;
  const lower = name.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  let hit = lower.indexOf(query, from);
  while (hit !== -1) {
    if (hit > from) parts.push(name.slice(from, hit));
    parts.push(
      <mark key={hit} className="rounded-[3px] bg-[#FFF3C4] text-inherit">
        {name.slice(hit, hit + query.length)}
      </mark>,
    );
    from = hit + query.length;
    hit = lower.indexOf(query, from);
  }
  if (from < name.length) parts.push(name.slice(from));
  return parts;
}

type GroupFolderPickerSectionProps = {
  tree: FolderTree;
  // 選んだフォルダ。未選択は null。
  folderId: number | null;
  onChange: (folderId: number) => void;
  // 「フォルダ管理タブ」リンク。
  onOpenFolderManager: () => void;
  // 入力チェックのエラー（未選択のとき）。
  error?: string;
};

function GroupFolderPickerSection({
  tree,
  folderId,
  onChange,
  onOpenFolderManager,
  error,
}: GroupFolderPickerSectionProps) {
  // 開いているフォルダの id（元HTML open）。
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  // フォルダ管理で削除されたフォルダは未選択として扱う。
  const selected = folderId === null ? undefined : tree.byId.get(folderId);

  const addOpen = (ids: number[]) =>
    setOpen((prev) => new Set([...prev, ...ids]));

  // 検索語が変わったら、一致したフォルダの上の階層を開く（元HTML renderTree）。
  const handleQueryChange = (value: string) => {
    setQuery(value);
    const v = value.trim().toLowerCase();
    if (!v) return;
    const ids: number[] = [];
    tree.byId.forEach((node) => {
      if (node.name.toLowerCase().includes(v)) {
        node.trail.slice(0, -1).forEach((a) => ids.push(a.id));
      }
    });
    addOpen(ids);
  };

  const toggleNode = (id: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // 1つでも開いていればすべて閉じる。何も開いていなければ、子を持つフォルダをすべて開く（元HTML toggleAll）。
  const anyOpen = open.size > 0;
  const toggleAll = () => {
    if (anyOpen) {
      setOpen(new Set());
      return;
    }
    const ids: number[] = [];
    tree.byId.forEach((node) => {
      if (node.children.length) ids.push(node.id);
    });
    setOpen(new Set(ids));
  };

  // 最上位フォルダの中をまとめて開く／閉じる（元HTML toggleSub）。
  const isSubAllOpen = (node: FolderTreeNode) =>
    foldersWithChildren(node).every((n) => open.has(n.id));
  const toggleSub = (node: FolderTreeNode) => {
    const ids = foldersWithChildren(node).map((n) => n.id);
    if (isSubAllOpen(node)) {
      setOpen((prev) => new Set([...prev].filter((id) => !ids.includes(id))));
    } else {
      addOpen(ids);
    }
  };

  // フォルダを選ぶ。上の階層も開いて見えるようにする（元HTML pickFolder）。
  const pick = (node: FolderTreeNode) => {
    onChange(node.id);
    addOpen(node.trail.slice(0, -1).map((a) => a.id));
  };

  const renderNodes = (nodes: FolderTreeNode[], depth: number): ReactNode => (
    <ul
      className={`m-0 list-none p-0 ${
        depth > 0
          ? "ml-[18px] border-l border-solid border-[#E3EDF4] pl-[8px]"
          : ""
      }`}
    >
      {nodes.map((node) => {
        const hasChildren = node.children.length > 0;
        const isOpen = open.has(node.id);
        const isSelected = selected?.id === node.id;
        const isTop = depth === 0;
        const subAllOpen = isTop && hasChildren && isSubAllOpen(node);

        // 文字・背景・アイコン色の出し分け（元HTMLのセレクタ詳細度どおりの結果）。
        //   最上位: 文字色は開閉で決まり（閉 #173B63 / 開 #1683D8）、選択中は背景 #BFE7FA。
        //   それ以外: 選択中は bg #E3F3FD / #1683D8 / 800。
        const pickClass = isTop
          ? `text-[16px] font-extrabold ${isOpen ? "text-[#1683D8]" : "text-[#173B63]"} ${
              isSelected ? "bg-[#BFE7FA]" : "bg-transparent hover:bg-[#F5FAFE]"
            }`
          : isSelected
            ? "bg-[#E3F3FD] text-[14.5px] font-extrabold text-[#1683D8]"
            : "bg-transparent text-[14.5px] font-semibold text-[#334155] hover:bg-[#F5FAFE]";
        const iconClass = isTop
          ? "size-[18px] text-[#1683D8]"
          : `size-[16px] ${isSelected ? "text-[#1683D8]" : "text-[#AAB7C4]"}`;

        return (
          <li
            key={node.id}
            className={
              isTop
                ? `mb-[4px] rounded-[12px] border border-solid px-[4px] pt-[2px] pb-[4px] ${
                    isOpen
                      ? "border-[#E3EDF4] bg-[#FAFDFF]"
                      : "border-transparent"
                  }`
                : undefined
            }
          >
            <div className="relative flex items-center gap-[4px] rounded-[8px]">
              <button
                type="button"
                aria-label={`${node.name}を開閉`}
                aria-expanded={hasChildren ? isOpen : undefined}
                onClick={() => toggleNode(node.id)}
                className={`flex h-[28px] w-[24px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-none bg-transparent text-[#718096] hover:bg-[#EAF5FB] hover:text-[#1683D8] ${
                  hasChildren ? "" : "invisible"
                }`}
              >
                <ChevIcon open={isOpen} />
              </button>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => pick(node)}
                className={`flex min-w-0 flex-1 cursor-pointer items-center gap-[8px] rounded-[8px] border-none px-[10px] py-[6px] text-left leading-[normal] ${pickClass}`}
              >
                <FolderIcon className={iconClass} />
                <span>{highlight(node.name, q)}</span>
              </button>
              {/* 元: .sub-fold { inline-flex / gap:5px / ml:auto / #718096 / 700 / 12.5px / h:26px / padding:0 8px / radius:8px }
                     :hover { bg:#E3F3FD / #1683D8 } svg { 14px } */}
              {isTop && hasChildren && (
                <button
                  type="button"
                  title="このフォルダの中をまとめて開く／閉じる"
                  onClick={() => toggleSub(node)}
                  className="ml-auto inline-flex h-[26px] shrink-0 cursor-pointer items-center gap-[5px] rounded-[8px] border-none bg-transparent px-[8px] text-[12.5px] leading-[normal] font-bold text-[#718096] hover:bg-[#E3F3FD] hover:text-[#1683D8]"
                >
                  <FoldIcon allOpen={subAllOpen} className="size-[14px]" />
                  {subAllOpen ? "すべて閉じる" : "すべて開く"}
                </button>
              )}
            </div>
            {hasChildren && isOpen && renderNodes(node.children, depth + 1)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <GroupCreateSection
      icon={<SectionIcon name="folder" />}
      title="グループの格納先フォルダ"
      description="このグループを格納するフォルダです。フォルダを1つ選んでください。"
    >
      <div data-field="folder" className="flex min-w-0 flex-col gap-[7px]">
        {/* 元: .tree-box（エラー時は .field.error .tree-box の赤枠） */}
        <div
          className={`overflow-hidden rounded-[12px] border border-solid bg-[#FFFFFF] ${
            error ? errorBorderClass : "border-[#E3EDF4]"
          }`}
        >
          {/* 元: .tree-top */}
          <div className="flex flex-wrap items-center gap-[12px] border-b border-solid border-[#E3EDF4] bg-[#FBFDFF] px-[14px] py-[12px]">
            {/* 元: .tree-top .input { flex:1 / min-w:180px / h:38px / 14px }（.input の枠・角丸・focus は共通） */}
            <input
              type="text"
              aria-label="フォルダ名で探す"
              placeholder="フォルダ名で探す"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              className="h-[38px] min-w-[180px] flex-1 rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[14px] text-[14px] text-[#17324D] placeholder:text-[#AAB7C4] focus:border-[#1683D8] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
            />
            {/* 元: .btn-small.fold-btn { inline-flex / gap:6px / h:38px / border:1px solid #E3EDF4 / bg:#fff / radius:9px /
                    padding:0 13px / 700 / 13px / #1683D8 } :hover { bg:#E3F3FD / border:#BFE7FA } svg { 14px } */}
            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex h-[38px] cursor-pointer items-center gap-[6px] rounded-[9px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[13px] text-[13px] leading-[normal] font-bold text-[#1683D8] hover:border-[#BFE7FA] hover:bg-[#E3F3FD]"
            >
              <FoldIcon allOpen={anyOpen} className="size-[14px]" />
              {anyOpen ? "すべて閉じる" : "すべて開く"}
            </button>
          </div>

          {/* 元: .tree-scroll */}
          <div className="max-h-[340px] overflow-auto px-[8px] pt-[8px] pb-[10px]">
            {tree.roots.length > 0 ? (
              renderNodes(tree.roots, 0)
            ) : (
              <p className="px-[10px] py-[6px] text-[13.5px] text-[#718096]">
                フォルダがまだありません。
              </p>
            )}
          </div>

          {/* 元: .tree-help { flex / items-start / gap:8px / padding:10px 14px / border-top:1px solid #E3EDF4 /
                  bg:#FBFDFF / 12.5px / #718096 / line-height:1.6 } */}
          <div className="flex items-start gap-[8px] border-t border-solid border-[#E3EDF4] bg-[#FBFDFF] px-[14px] py-[10px] text-[12.5px] leading-[1.6] text-[#718096]">
            <InfoIcon />
            <span>
              探しているフォルダがないときは、
              {/* 元: .link-btn { 13px / 700 / #1683D8 / padding:4px 6px / radius:6px } :hover { bg:#E3F3FD } */}
              <button
                type="button"
                onClick={onOpenFolderManager}
                className="cursor-pointer rounded-[6px] border-none bg-transparent px-[6px] py-[4px] text-[13px] font-bold text-[#1683D8] hover:bg-[#E3F3FD]"
              >
                フォルダ管理タブ
              </button>
              で追加できます。入力中の内容は下書きとして残せます。
            </span>
          </div>
        </div>

        {/* 元: .path-line { flex / items-center / wrap / gap:6px / 13.5px / #718096 / 600 } */}
        <div className="flex flex-wrap items-center gap-[6px] text-[13.5px] font-semibold text-[#718096]">
          {selected ? (
            <>
              <span>格納先：</span>
              {selected.trail.map((node, i) => {
                const last = i === selected.trail.length - 1;
                return (
                  <span key={node.id} className="contents">
                    {i > 0 && <span className="text-[#AAB7C4]">›</span>}
                    {/* 元: .path-chip { inline-flex / h:24px / padding:0 10px / radius:6px / bg:#E3F3FD / #1683D8 / 700 / 12px }
                           .last { bg:#1683D8 / #fff } */}
                    <span
                      className={`inline-flex h-[24px] items-center rounded-[6px] px-[10px] text-[12px] font-bold ${
                        last
                          ? "bg-[#1683D8] text-[#FFFFFF]"
                          : "bg-[#E3F3FD] text-[#1683D8]"
                      }`}
                    >
                      {node.name}
                    </span>
                  </span>
                );
              })}
            </>
          ) : (
            // 元: .hint { 12.5px / #718096 / line-height:1.6 }（太さは .path-line の 600 を引き継ぐ）
            <span className="text-[12.5px] leading-[1.6]">
              まだ選ばれていません。上の一覧からフォルダをクリックしてください。
            </span>
          )}
        </div>
        <FieldError message={error} />
      </div>
    </GroupCreateSection>
  );
}

export default GroupFolderPickerSection;
