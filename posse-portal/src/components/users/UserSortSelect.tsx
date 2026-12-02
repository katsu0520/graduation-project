"use client";

// 並び順の切り替え（元HTML の .sort-box）。50音順 / フェーズ順 / 所属POSSE順。

import { SORT_OPTIONS, type UserSortKey } from "@/lib/userSort";

type UserSortSelectProps = {
  value: UserSortKey;
  onChange: (value: UserSortKey) => void;
};

// 右端の矢印（元: select の background-image。stroke #718096 = muted）
const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23718096' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

function UserSortSelect({ value, onChange }: UserSortSelectProps) {
  return (
    // 元: .sort-box（inline-flex / gap:8 / margin-left:auto / 13px 600 muted）
    <label className="text-muted ml-auto inline-flex items-center gap-[8px] text-[13px] font-semibold">
      <span>並び順</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as UserSortKey)}
        style={{ backgroundImage: CHEVRON }}
        className="border-border text-text focus:border-brand h-[40px] cursor-pointer appearance-none rounded-[10px] border bg-white bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-[32px] pl-[12px] text-[13.5px] font-semibold outline-0 focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default UserSortSelect;
