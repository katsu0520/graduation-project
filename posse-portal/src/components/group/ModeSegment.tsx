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
    <div className="mb-6 inline-flex w-fit gap-1 self-start rounded-[10px] bg-[#eef1f3] p-1">
      {modes.map(({ key, label }) => {
        const active = key === mode;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`rounded-lg px-[18px] py-[9px] text-[14.5px] font-bold ${
              active
                ? "bg-white text-[#0071bc] shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
                : "bg-transparent text-[#8A8A8A]"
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
