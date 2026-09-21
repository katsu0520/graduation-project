"use client";

import {
  POSSE_OPTIONS,
  PHASE_OPTIONS,
  ROLE_OPTIONS,
} from "./constants";

type MemberFilterPanelProps = {
  posseFilter: string[];
  phaseFilter: string[];
  roleFilter: string[];
  onTogglePosse: (value: string) => void;
  onTogglePhase: (value: string) => void;
  onToggleRole: (value: string) => void;
  onClear: () => void;
};

function MemberFilterPanel({
  posseFilter,
  phaseFilter,
  roleFilter,
  onTogglePosse,
  onTogglePhase,
  onToggleRole,
  onClear,
}: MemberFilterPanelProps) {
  return (
    <div className="flex flex-wrap items-start gap-10 border-t border-[#e5e8ea] px-4 pt-4 pb-5">
      <FilterColumn
        label="所属POSSE"
        options={POSSE_OPTIONS}
        selected={posseFilter}
        onToggle={onTogglePosse}
      />
      <FilterColumn
        label="現在のフェーズ"
        options={PHASE_OPTIONS}
        selected={phaseFilter}
        onToggle={onTogglePhase}
      />
      <FilterColumn
        label="ロール（複数選択可）"
        options={ROLE_OPTIONS}
        selected={roleFilter}
        onToggle={onToggleRole}
      />
      <button
        type="button"
        onClick={onClear}
        className="self-center rounded-lg border border-[#e5e8ea] px-5 py-2.5 text-[15px] font-bold whitespace-nowrap text-[#2b2b2b] hover:bg-[#f0f3f5]"
      >
        条件をクリア
      </button>
    </div>
  );
}

type FilterColumnProps = {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
};

function FilterColumn({
  label,
  options,
  selected,
  onToggle,
}: FilterColumnProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-sm font-bold text-[#6b7280]">{label}</span>
      <div className="flex max-w-[330px] flex-wrap gap-x-[18px] gap-y-2.5">
        {options.map((opt) => (
          <label
            key={opt}
            className="flex cursor-pointer items-center gap-1.5 text-[15px] whitespace-nowrap text-[#2b2b2b]"
          >
            <input
              type="checkbox"
              className="size-4 accent-[#0071bc]"
              checked={selected.includes(opt)}
              onChange={() => onToggle(opt)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default MemberFilterPanel;
