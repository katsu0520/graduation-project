// モード切替セグメント（POSSE生として / 本部生として）。
"use client";

import type { GroupModeKey } from "@/components/group/types";

type ModeSegmentProps = {
    mode: GroupModeKey;
    onChange: (mode: GroupModeKey) => void;
};

const modes: { key: GroupModeKey; label: string }[] = [
    { key: "posse", label: "POSSE生として" },
    { key: "hq", label: "本部生として" },
];

function ModeSegment({ mode, onChange }: ModeSegmentProps) {
    return (
        <div className="mb-6 inline-flex w-fit self-start gap-1 rounded-[10px] bg-[#eef1f3] p-1">
            {modes.map(({ key, label }) => {
                const active = key === mode;
                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => onChange(key)}
                        className={`rounded-lg px-[18px] py-[9px] text-[14.5px] font-bold ${
                            active
                                ? "bg-white text-[#0071bc] shadow-sm"
                                : "bg-transparent text-gray-400"
                        }`}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    );
}

export default ModeSegment;
