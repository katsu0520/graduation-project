// 本部生モード。
// 全POSSE・全タームのツリーを、フォルダを掘り下げながらパンくずでたどる汎用ナビ。
// section ノードは見出し＋グリッドで表示し、それ以外（folder/group）はグリッドに並べる。
"use client";

import { useState } from "react";
import GroupGrid from "@/components/group/GroupGrid";
import GroupTabs from "@/components/group/GroupTabs";
import SectionLabel from "@/components/group/SectionLabel";
import { hqArchiveTree, hqGroupsTree } from "@/components/group/data";
import type { GroupNode, GroupTabKey } from "@/components/group/types";

type HqModeProps = {
    onTabChange?: (tab: GroupTabKey) => void;
};

// section の中身も含めて id でノードを探す
function findNodeById(nodes: GroupNode[], id: string): GroupNode | null {
    for (const node of nodes) {
        if (node.id === id) return node;
        if (node.kind === "section" && node.children) {
            const found = findNodeById(node.children, id);
            if (found) return found;
        }
    }
    return null;
}

function HqMode({ onTabChange }: HqModeProps) {
    const [tab, setTab] = useState<GroupTabKey>("groups");
    // たどっているフォルダのパス（パンくず用）
    const [path, setPath] = useState<GroupNode[]>([]);

    const rootNodes = tab === "groups" ? hqGroupsTree : hqArchiveTree;
    const rootGridSize = tab === "groups" ? "regular" : "small";
    const rootLabel = tab === "groups" ? "グループ" : "アーカイブ";

    // 現在の階層の子ノード
    const currentChildren =
        path.length === 0 ? rootNodes : (path[path.length - 1].children ?? []);

    const changeTab = (next: GroupTabKey) => {
        setTab(next);
        setPath([]);
        onTabChange?.(next);
    };

    const drill = (id: string) => {
        const node = findNodeById(currentChildren, id);
        if (node && node.kind === "folder") {
            setPath((prev) => [...prev, node]);
            window.scrollTo(0, 0);
        }
    };

    // index < 0 でルート、それ以外は index までのパスに戻す
    const breadcrumbClick = (index: number) => {
        setPath((prev) => (index < 0 ? [] : prev.slice(0, index + 1)));
        window.scrollTo(0, 0);
    };

    // section と非 section を分けて表示
    const sections = currentChildren.filter((c) => c.kind === "section");
    const flat = currentChildren.filter((c) => c.kind !== "section");

    return (
        <div>
            <GroupTabs
                tabs={[
                    { key: "groups", label: "グループ", count: "全POSSE" },
                    { key: "archive", label: "アーカイブ", count: "全POSSE" },
                ]}
                activeTab={tab}
                onChange={changeTab}
            />

            {/* パンくず（ルート以外で表示） */}
            {path.length > 0 && (
                <p className="mb-5 text-sm text-gray-400">
                    <button
                        type="button"
                        onClick={() => breadcrumbClick(-1)}
                        className="font-semibold text-[#0071bc] hover:underline"
                    >
                        {rootLabel}
                    </button>
                    {path.map((node, i) => {
                        const isLast = i === path.length - 1;
                        return (
                            <span key={node.id}>
                                <span className="mx-1.5">＞</span>
                                {isLast ? (
                                    <span>{node.name}</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => breadcrumbClick(i)}
                                        className="font-semibold text-[#0071bc] hover:underline"
                                    >
                                        {node.name}
                                    </button>
                                )}
                            </span>
                        );
                    })}
                </p>
            )}

            {/* セクション（見出し＋グリッド） */}
            {sections.length > 0 && (
                <div className="flex flex-col gap-9">
                    {sections.map((sec) => {
                        // section 内にフォルダが含まれるなら small、グループのみなら regular
                        const hasFolder = (sec.children ?? []).some(
                            (c) => c.kind === "folder",
                        );
                        return (
                            <div key={sec.id}>
                                <SectionLabel title={sec.name} desc={sec.desc} />
                                <GroupGrid
                                    nodes={sec.children ?? []}
                                    size={hasFolder ? "small" : "regular"}
                                    onOpen={drill}
                                />
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 非セクション（folder / group）のグリッド */}
            {flat.length > 0 && (
                <div className={sections.length > 0 ? "mt-9" : ""}>
                    <GroupGrid nodes={flat} size={rootGridSize} onOpen={drill} />
                </div>
            )}

            {/* 表示するものが無い場合の保険（型上は起きにくい） */}
            {sections.length === 0 && flat.length === 0 && (
                <p className="text-sm text-gray-400">グループはありません。</p>
            )}
        </div>
    );
}

export default HqMode;
