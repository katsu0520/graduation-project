"use client";

// 詳細条件（元HTML の .adv-toggle と .adv パネル）。
// 所属POSSE・現在のフェーズ・ロールの複数選択と「条件をクリア」。
// 開閉ボタンは .filter-row に、パネルはその下に置くため 2 つのコンポーネントに分ける。

import {
  PHASE_OPTIONS,
  POSSE_OPTIONS,
  ROLE_FILTER_OPTIONS,
} from "@/lib/userFilter";
import type { UserFilterCriteria } from "@/types/userManagement";

type AdvancedToggleProps = {
  isOpen: boolean;
  onToggle: () => void;
  panelId: string;
};

// 元: .adv-toggle（h:40 / px:14 / border / radius:10 / font 13.5px 600）
export function UserAdvancedToggle({
  isOpen,
  onToggle,
  panelId,
}: AdvancedToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      className="border-border text-text hover:bg-mist inline-flex h-[40px] cursor-pointer items-center gap-[6px] rounded-[10px] border bg-white px-[14px] text-[13.5px] font-semibold"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-[16px]"
      >
        <path d="M21 4h-7" />
        <path d="M10 4H3" />
        <path d="M21 12h-9" />
        <path d="M8 12H3" />
        <path d="M21 20h-5" />
        <path d="M12 20H3" />
        <path d="M14 2v4" />
        <path d="M8 10v4" />
        <path d="M16 18v4" />
      </svg>
      詳細条件
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`size-[16px] transition-transform duration-150 ${
          isOpen ? "rotate-180" : ""
        }`}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  );
}

type PanelProps = {
  id: string;
  isOpen: boolean;
  criteria: UserFilterCriteria;
  onChange: (next: UserFilterCriteria) => void;
  onClear: () => void;
};

// 配列に値が含まれていれば外し、無ければ足す。
function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

type ChipGroupProps<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (value: T) => void;
};

// 元: .fgroup / .fl / .fchips / .fchip
function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: ChipGroupProps<T>) {
  return (
    <div className="flex flex-col gap-[9px]">
      <span className="text-muted text-[12.5px] font-bold">{label}</span>
      <div className="flex max-w-[360px] flex-wrap gap-[8px]">
        {options.map((option) => (
          <label
            key={option.value}
            className="text-text inline-flex cursor-pointer items-center gap-[6px] text-[13.5px]"
          >
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="accent-brand size-[15px] cursor-pointer"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}

const posseOptions = POSSE_OPTIONS.map((v) => ({ value: v, label: v }));
const phaseOptions = PHASE_OPTIONS.map((v) => ({ value: v, label: v }));

// 元: .adv（閉じているときは非表示 / 開くと flex / gap:28 / wrap / pt:16 / border-top）
export function UserAdvancedPanel({
  id,
  isOpen,
  criteria,
  onChange,
  onClear,
}: PanelProps) {
  return (
    <div
      id={id}
      hidden={!isOpen}
      className="border-border flex-wrap gap-[28px] border-t pt-[16px] data-[open=true]:flex"
      data-open={isOpen}
    >
      <ChipGroup
        label="所属POSSE"
        options={posseOptions}
        selected={criteria.posses}
        onToggle={(v) =>
          onChange({ ...criteria, posses: toggleValue(criteria.posses, v) })
        }
      />
      <ChipGroup
        label="現在のフェーズ"
        options={phaseOptions}
        selected={criteria.phases}
        onToggle={(v) =>
          onChange({ ...criteria, phases: toggleValue(criteria.phases, v) })
        }
      />
      <ChipGroup
        label="ロール（複数選択可）"
        options={ROLE_FILTER_OPTIONS}
        selected={criteria.roles}
        onToggle={(v) =>
          onChange({ ...criteria, roles: toggleValue(criteria.roles, v) })
        }
      />
      {/* 元: .adv-actions（flex / align-items:flex-end）+ .btn.ghost.sm */}
      <div className="flex items-end">
        <button
          type="button"
          onClick={onClear}
          className="border-border text-text hover:bg-mist inline-flex h-[32px] cursor-pointer items-center rounded-[8px] border bg-white px-[12px] text-[12.5px] font-bold whitespace-nowrap"
        >
          条件をクリア
        </button>
      </div>
    </div>
  );
}
