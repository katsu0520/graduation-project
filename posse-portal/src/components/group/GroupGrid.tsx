// フォルダ / グループカードを並べるグリッド。
// HTML版の .grid.regular / .grid.small に対応（列幅の最小値が異なる）。
import FolderCard from "@/components/group/FolderCard";
import type { GroupNode } from "@/components/group/types";

type GroupGridProps = {
    nodes: GroupNode[];
    size?: "regular" | "small";
    onOpen?: (id: string) => void;
};

function GroupGrid({ nodes, size = "regular", onOpen }: GroupGridProps) {
    // minmax の最小幅で regular / small を切り替える
    const minWidth = size === "small" ? "132px" : "170px";

    return (
        <div
            className="grid gap-[18px]"
            style={{
                gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}, 1fr))`,
            }}
        >
            {nodes.map((node) => (
                <FolderCard
                    key={node.id}
                    node={node}
                    small={size === "small"}
                    onOpen={onOpen}
                />
            ))}
        </div>
    );
}

export default GroupGrid;
