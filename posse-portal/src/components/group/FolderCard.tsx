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
        <div className={`relative rounded-md ${iconColorClass[color]} ${size}`}>
            <span
                className={`absolute -top-1.5 left-0 rounded-t ${iconColorClass[color]} ${tab}`}
            />
        </div>
    );
}

function FolderCard({ node, small = false, onOpen }: FolderCardProps) {
    const color = node.color ?? "neutral";
    const isFolder = node.kind === "folder";
    const clickable = isFolder && !!onOpen;

    const baseClass =
        "group relative flex flex-col rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md";
    const sizeClass = small ? "gap-2 p-3.5" : "gap-2.5 p-4";
    const cursorClass = clickable ? "cursor-pointer" : "cursor-default";

    return (
        <div
            className={`${baseClass} ${sizeClass} ${cursorClass}`}
            onClick={clickable ? () => onOpen(node.id) : undefined}
        >
            {/* 未読ドット */}
            {node.unread && (
                <span className="absolute top-3.5 right-3.5 size-2 rounded-full bg-[#e4573d]" />
            )}

            <FolderIcon color={color} small={small} />

            <div
                className={`font-bold leading-tight text-[#2b2b2b] ${small ? "text-[13.5px]" : "text-[15px]"}`}
            >
                {node.name}
            </div>

            {/* 閲覧のみ / メタ / 中を見る → */}
            {node.viewOnly ? (
                <span className="self-start rounded-full bg-[#eef1f3] px-2 py-0.5 text-[11px] text-gray-400">
                    閲覧のみ
                </span>
            ) : isFolder && !node.meta ? (
                <div className="text-xs">
                    <span className="font-semibold text-[#0071bc]">中を見る →</span>
                </div>
            ) : node.meta ? (
                <div className="text-xs text-gray-400">{node.meta}</div>
            ) : null}
        </div>
    );
}

export default FolderCard;
