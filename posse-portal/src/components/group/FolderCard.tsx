// グループ一覧のフォルダ / グループカード。
// - folder: クリックで中へ掘り下げる（onOpen を呼ぶ）
// - group:  末端。今回はリンク空なのでプレースホルダ表示（クリック無効）
// アイコン色・未読ドット・「閲覧のみ」バッジ・メタ / 「中を見る →」を表示する。
import type { FolderColor, GroupNode } from "@/components/group/types";

type FolderCardProps = {
  node: GroupNode;
  small?: boolean; // small グリッド用に少し小さめの見た目
  onOpen?: (id: string) => void; // folder のときの掘り下げハンドラ
};

// アイコン色クラス（HTML版の .folder-icon.{color} 相当）
const iconColorClass: Record<FolderColor, string> = {
  neutral: "bg-[#b9c2ca]",
  hbs: "bg-[#6b7280]",
  mu: "bg-[#0891b2]",
  yokomoku: "bg-[#8b5cf6]",
  hq: "bg-[#0071bc]",
};

// フォルダ形アイコン（タブの出っ張り付き）
function FolderIcon({ color, small }: { color: FolderColor; small?: boolean }) {
  const size = small ? "h-[26px] w-[34px]" : "h-[34px] w-[44px]";
  const tab = small ? "h-1.5 w-[15px]" : "h-2 w-5";
  return (
    <div
      className={`relative rounded-[6px_8px_8px_8px] ${iconColorClass[color]} ${size}`}
    >
      <span
        className={`absolute -top-[7px] left-0 rounded-t-[4px] ${iconColorClass[color]} ${tab}`}
      />
    </div>
  );
}

function FolderCard({ node, small = false, onOpen }: FolderCardProps) {
  const color = node.color ?? "neutral";
  const isFolder = node.kind === "folder";
  const clickable = isFolder && !!onOpen;

  const baseClass =
    "group relative flex flex-col rounded-[14px] border border-[#E5E8EA] bg-white transition hover:-translate-y-px hover:shadow-[0_4px_14px_rgba(0,0,0,0.06)]";
  const sizeClass = small ? "gap-2 px-3 py-3.5" : "gap-2.5 px-4 py-[18px]";
  const cursorClass = clickable ? "cursor-pointer" : "cursor-default";

  return (
    <div
      className={`${baseClass} ${sizeClass} ${cursorClass}`}
      onClick={clickable ? () => onOpen(node.id) : undefined}
    >
      {/* 未読ドット */}
      {node.unread && (
        <span className="absolute top-3.5 right-3.5 size-2 rounded-full bg-[#E4573D]" />
      )}

      <FolderIcon color={color} small={small} />

      <div
        className={`font-bold text-[#2b2b2b] ${small ? "text-[13.5px]" : "text-[15px]"} leading-[1.4]`}
      >
        {node.name}
      </div>

      {/* 閲覧のみ / メタ / 中を見る → */}
      {node.viewOnly ? (
        <span className="self-start rounded-full bg-[#EEF1F3] px-2 py-0.5 text-[11px] text-[#8A8A8A]">
          閲覧のみ
        </span>
      ) : isFolder && !node.meta ? (
        <div className="text-[11.5px]">
          <span className="font-semibold text-[#0071bc]">中を見る →</span>
        </div>
      ) : node.meta ? (
        <div className="text-xs text-[#8A8A8A]">{node.meta}</div>
      ) : null}
    </div>
  );
}

export default FolderCard;
