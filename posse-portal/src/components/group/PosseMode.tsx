// POSSE生モード。
// - グループタブ: 「定例グループ」「臨時イベント」の2セクション。臨時内のフォルダ（夏ハッカソン）は掘り下げ可能。
// - アーカイブタブ: フォルダ一覧 → クリックで中身へドリルダウン。
// いずれも1階層のドリルダウン＋パンくず戻りで動作する。
"use client";

import { useState } from "react";
import GroupGrid from "@/components/group/GroupGrid";
import GroupTabs from "@/components/group/GroupTabs";
import SectionLabel from "@/components/group/SectionLabel";
import {
    posseArchive,
    posseRegularGroups,
    posseTempEvents,
} from "@/components/group/data";
import type { GroupNode, GroupTabKey } from "@/components/group/types";

type PosseModeProps = {
    onTabChange?: (tab: GroupTabKey) => void;
};

function Breadcrumb({
    trail,
    onRoot,
}: {
    trail: string[];
    onRoot: () => void;
}) {
    return (
        <p className="mb-5 text-sm text-gray-400">
            <button
                type="button"
                onClick={onRoot}
                className="font-semibold text-[#0071bc] hover:underline"
            >
                {trail[0]}
            </button>
            {trail.slice(1).map((label, i) => (
                <span key={i}>
                    <span className="mx-1.5">＞</span>
                    {i === trail.length - 2 ? (
                        <span>{label}</span>
                    ) : (
                        <button
                            type="button"
                            onClick={onRoot}
                            className="font-semibold text-[#0071bc] hover:underline"
                        >
                            {label}
                        </button>
                    )}
                </span>
            ))}
        </p>
    );
}

function FolderHeader({ name }: { name: string }) {
    return (
        <h1 className="mb-1 flex items-center gap-2.5 text-[22px] font-bold">
            <span className="text-xl">📁</span>
            {name}
        </h1>
    );
}

function PosseMode({ onTabChange }: PosseModeProps) {
    const [tab, setTab] = useState<GroupTabKey>("groups");
    // 開いているフォルダ（null ならルート表示）
    const [openFolder, setOpenFolder] = useState<GroupNode | null>(null);

    const changeTab = (next: GroupTabKey) => {
        setTab(next);
        setOpenFolder(null);
        onTabChange?.(next);
    };

    const openFolderById = (nodes: GroupNode[], id: string) => {
        const node = nodes.find((n) => n.id === id);
        if (node && node.kind === "folder") {
            setOpenFolder(node);
            window.scrollTo(0, 0);
        }
    };

    const backToRoot = () => {
        setOpenFolder(null);
        window.scrollTo(0, 0);
    };

    return (
        <div>
            <GroupTabs
                tabs={[
                    { key: "groups", label: "グループ", count: "7" },
                    { key: "archive", label: "アーカイブ", count: "3" },
                ]}
                activeTab={tab}
                onChange={changeTab}
            />

            {/* グループタブ */}
            {tab === "groups" &&
                (openFolder ? (
                    <div>
                        <div className="mb-5">
                            <FolderHeader name={openFolder.name} />
                            <Breadcrumb
                                trail={["グループ", "臨時イベント", openFolder.name]}
                                onRoot={backToRoot}
                            />
                        </div>
                        <GroupGrid nodes={openFolder.children ?? []} size="small" />
                    </div>
                ) : (
                    <div className="flex flex-col gap-9">
                        <div>
                            <SectionLabel
                                title="定例グループ"
                                desc="毎週・継続的に活動するグループ"
                            />
                            <GroupGrid nodes={posseRegularGroups} size="regular" />
                        </div>
                        <div>
                            <SectionLabel
                                title="臨時イベント"
                                desc="期間限定で開催され、終了後はアーカイブされます"
                            />
                            <GroupGrid
                                nodes={posseTempEvents}
                                size="small"
                                onOpen={(id) => openFolderById(posseTempEvents, id)}
                            />
                        </div>
                    </div>
                ))}

            {/* アーカイブタブ */}
            {tab === "archive" &&
                (openFolder ? (
                    <div>
                        <div className="mb-5">
                            <FolderHeader name={openFolder.name} />
                            <Breadcrumb
                                trail={["アーカイブ", openFolder.name]}
                                onRoot={backToRoot}
                            />
                        </div>
                        <GroupGrid nodes={openFolder.children ?? []} size="small" />
                    </div>
                ) : (
                    <GroupGrid
                        nodes={posseArchive}
                        size="small"
                        onOpen={(id) => openFolderById(posseArchive, id)}
                    />
                ))}
        </div>
    );
}

export default PosseMode;
