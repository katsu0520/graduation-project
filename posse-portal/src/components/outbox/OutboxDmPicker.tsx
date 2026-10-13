"use client";

// 個人宛（DM）の相手選び（元HTML の #mode-dm 一式 / applyFilters / renderPicker / renderRcpt）。
//
// 機能（N3）:
//   ・名前・メールアドレスでの検索（元HTML #m-q / applyFilters）
//   ・詳細条件（所属POSSE / フェーズ / ロールの複数選択チップ。元HTML filter-panel）
//   ・複数選択（picker-row の checkbox。元HTML toggleRcpt）
//   ・表示中のすべてを選ぶ／解除（元HTML selectAllShown / sel-all）
//   ・選択中の人数表示・選んだ相手のチップ表示・個別解除・すべて解除（元HTML renderRcpt / clearRcpt）
//
// 選択状態（selectedIds）と変更（onChange）は親（OutboxNoticeForm）が管理する。
// 検索語・絞り込み条件・パネル開閉はこのコンポーネントの内部 state。

import { useId, useMemo, useState } from "react";
import {
  POSSE_OPTIONS,
  PHASES,
  ROLES,
  ROSTER,
  type RosterMember,
} from "@/lib/dummy/outboxRoster.data";

type OutboxDmPickerProps = {
  // 選択中の相手 id 配列（元HTML Object.keys(rcpt)）。
  selectedIds: string[];
  // 選択変更（次の選択 id 配列を返す）。
  onChange: (next: string[]) => void;
  // エラー枠表示（元HTML .field.error）。
  hasError?: boolean;
};

// 絞り込み条件（元HTML vals('f-posse') 等）。
type DmFilterState = {
  q: string;
  posse: string[];
  phase: string[];
  role: string[];
};

const EMPTY_FILTER: DmFilterState = { q: "", posse: [], phase: [], role: [] };

// ロール → タグ色クラス（元HTML roleCls / .tag.honbu / .tag.sabari）。
function roleTagClass(role: string): string {
  if (role === "本部") return "bg-[#fef3c7] text-[#92400e]";
  if (role === "サバリ") return "bg-[#e0f2fe] text-[#075985]";
  return "bg-mist text-muted";
}

// 虫めがねアイコン（元HTML I.search）。
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </svg>
  );
}

// 下向きシェブロン（元HTML I.down）。
function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// ✕アイコン（元HTML I.x）。
function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function OutboxDmPicker({
  selectedIds,
  onChange,
  hasError = false,
}: OutboxDmPickerProps) {
  const [filter, setFilter] = useState<DmFilterState>(EMPTY_FILTER);
  const [panelOpen, setPanelOpen] = useState(false);
  const searchId = useId();

  // 絞り込み後の名簿（元HTML applyFilters の filtered）。
  const filtered = useMemo(() => {
    const q = filter.q.trim().toLowerCase();
    return ROSTER.filter(
      (m) =>
        (!q ||
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q)) &&
        (!filter.posse.length || filter.posse.includes(m.posse)) &&
        (!filter.phase.length || filter.phase.includes(m.phase)) &&
        (!filter.role.length || filter.role.includes(m.role)),
    );
  }, [filter]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  // 選択中の相手（元HTML rcpt を id 順で）。
  const selectedMembers: RosterMember[] = selectedIds
    .map((id) => ROSTER.find((m) => m.id === id))
    .filter((m): m is RosterMember => Boolean(m));

  // 詳細条件の有効数（元HTML には明示が無いが、グループ側に合わせてバッジ表示）。
  const conditionCount =
    filter.posse.length + filter.phase.length + filter.role.length;

  // 表示中の全選択状態（元HTML all / some）。
  const allShown = filtered.length > 0 && filtered.every((m) => selectedSet.has(m.id));
  const someShown = filtered.some((m) => selectedSet.has(m.id));

  // 個別トグル（元HTML toggleRcpt）。
  const toggleMember = (id: string, on: boolean) => {
    const set = new Set(selectedIds);
    if (on) set.add(id);
    else set.delete(id);
    onChange([...set]);
  };

  // 表示中のすべてを選ぶ／解除（元HTML selectAllShown）。
  const toggleAllShown = (on: boolean) => {
    const set = new Set(selectedIds);
    filtered.forEach((m) => {
      if (on) set.add(m.id);
      else set.delete(m.id);
    });
    onChange([...set]);
  };

  // すべて解除（元HTML clearRcpt）。
  const clearAll = () => onChange([]);

  // 絞り込み条件チップのトグル（元HTML applyFilters の各 vals）。
  const toggleFilterChip = (
    key: "posse" | "phase" | "role",
    value: string,
    on: boolean,
  ) => {
    setFilter((prev) => {
      const set = new Set(prev[key]);
      if (on) set.add(value);
      else set.delete(value);
      return { ...prev, [key]: [...set] };
    });
  };

  // 条件をクリア（元HTML clearFilters。検索語も消す）。
  const clearFilter = () => setFilter(EMPTY_FILTER);

  // 絞り込みチップ（元: .chip-check）。
  const renderChip = (
    key: "posse" | "phase" | "role",
    value: string,
  ) => {
    const checked = filter[key].includes(value);
    return (
      <label key={value} className="relative inline-flex cursor-pointer">
        <input
          type="checkbox"
          className="peer absolute h-0 w-0 opacity-0"
          checked={checked}
          onChange={(e) => toggleFilterChip(key, value, e.target.checked)}
        />
        <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors">
          {value}
        </span>
      </label>
    );
  };

  return (
    <div className="flex flex-col gap-[7px]">
      {/* 検索行（元: .search-row） */}
      <div className="flex flex-wrap items-center gap-[10px]">
        {/* 名前・メール検索（元: .m-search） */}
        <label className="border-border focus-within:border-brand flex h-[44px] min-w-[220px] flex-1 items-center gap-[8px] rounded-[12px] border bg-white px-[14px] focus-within:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]">
          <SearchIcon className="text-muted h-[18px] w-[18px] shrink-0" />
          <input
            id={searchId}
            type="text"
            value={filter.q}
            placeholder="名前・メールアドレスで探す"
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, q: e.target.value }))
            }
            className="text-text min-w-0 flex-1 border-none bg-transparent text-[15px] outline-none"
          />
        </label>
        {/* 詳細条件トグル（元: .btn-ghost） */}
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className={`border-border flex h-[44px] items-center gap-[6px] rounded-[12px] border bg-white px-[16px] text-[14px] font-bold ${
            panelOpen ? "border-brand text-brand bg-sky" : "text-body-text"
          }`}
        >
          <span>
            {conditionCount ? `詳細条件（${conditionCount}）` : "詳細条件"}
          </span>
          <ChevronDown
            className={`h-[16px] w-[16px] transition-transform duration-200 ${
              panelOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {/* 件数（元: .result-count） */}
        <span className="text-muted text-[13.5px] font-semibold whitespace-nowrap">
          {filtered.length} 件
        </span>
      </div>

      {/* 絞り込みパネル（元: .fold .filter-panel。grid-rows アニメで開閉） */}
      <div
        className="grid transition-[grid-template-rows] duration-[220ms] ease"
        style={{ gridTemplateRows: panelOpen ? "1fr" : "0fr" }}
      >
        <div
          className="min-h-0 overflow-hidden"
          style={{ visibility: panelOpen ? "visible" : "hidden" }}
        >
          <div className="border-border mt-[2px] flex flex-col gap-[12px] rounded-[12px] border bg-[#FBFDFF] px-[18px] py-[14px]">
            {/* 所属POSSE（元: frow） */}
            <div className="flex items-start gap-[14px] max-[820px]:flex-col max-[820px]:gap-[6px]">
              <div className="text-muted w-[92px] shrink-0 pt-[7px] text-[13px] font-bold">
                所属POSSE
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {POSSE_OPTIONS.map((v) => renderChip("posse", v))}
              </div>
            </div>
            {/* フェーズ（元: frow） */}
            <div className="flex items-start gap-[14px] max-[820px]:flex-col max-[820px]:gap-[6px]">
              <div className="text-muted w-[92px] shrink-0 pt-[7px] text-[13px] font-bold">
                フェーズ
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {PHASES.map((v) => renderChip("phase", v))}
              </div>
            </div>
            {/* ロール（元: frow） */}
            <div className="flex items-start gap-[14px] max-[820px]:flex-col max-[820px]:gap-[6px]">
              <div className="text-muted w-[92px] shrink-0 pt-[7px] text-[13px] font-bold">
                ロール
              </div>
              <div className="flex flex-wrap gap-[8px]">
                {ROLES.map((v) => renderChip("role", v))}
              </div>
            </div>
            {/* 条件クリア（元: .fpanel-foot） */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearFilter}
                className="text-muted hover:bg-mist rounded-[6px] px-[6px] py-[4px] text-[13px] font-bold"
              >
                条件をクリア
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 一括選択バー（元: .bulk-bar） */}
      <div className="bg-page border-border flex flex-wrap items-center gap-[12px] rounded-[12px] border px-[14px] py-[10px]">
        <label className="text-text flex cursor-pointer items-center gap-[8px] text-[14px] font-bold">
          <input
            type="checkbox"
            className="accent-brand h-[17px] w-[17px]"
            checked={allShown}
            ref={(el) => {
              if (el) el.indeterminate = !allShown && someShown;
            }}
            onChange={(e) => toggleAllShown(e.target.checked)}
          />
          <span>表示中のすべてを選ぶ（{filtered.length}人）</span>
        </label>
        <span className="text-text text-[13.5px] font-bold">
          選択中 {selectedIds.length} 人
        </span>
      </div>

      {/* 相手一覧（元: .picker-list） */}
      <div
        className={`border-border max-h-[430px] overflow-auto rounded-[12px] border bg-white ${
          hasError ? "outline-red outline outline-[1.5px]" : ""
        }`}
      >
        {filtered.length ? (
          filtered.map((m) => {
            const checked = selectedSet.has(m.id);
            return (
              <label
                key={m.id}
                className={`border-border flex cursor-pointer items-center gap-[14px] border-b px-[16px] py-[11px] last:border-b-0 ${
                  checked ? "bg-[#F4FAFF]" : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="accent-brand h-[17px] w-[17px] shrink-0"
                  aria-label={`${m.name}に送る`}
                  checked={checked}
                  onChange={(e) => toggleMember(m.id, e.target.checked)}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className="text-text text-[15px] font-bold">
                    {m.name}
                  </span>
                  <span className="text-muted overflow-hidden text-[12.5px] text-ellipsis whitespace-nowrap">
                    {m.posse} {m.term}・{m.phase}・{m.email}
                  </span>
                </div>
                {m.role !== "メンバー" && (
                  <span
                    className={`inline-flex h-[24px] shrink-0 items-center rounded-[6px] px-[10px] text-[12px] font-bold whitespace-nowrap ${roleTagClass(
                      m.role,
                    )}`}
                  >
                    {m.role}
                  </span>
                )}
              </label>
            );
          })
        ) : (
          <div className="text-muted px-[20px] py-[30px] text-center text-[14px]">
            条件に合うメンバーがいません
          </div>
        )}
      </div>

      {/* 選んだ相手パネル（元: .sel-panel） */}
      <div className="mt-[12px] flex flex-col gap-[10px]">
        <div className="text-muted flex flex-wrap items-center justify-between gap-[12px] text-[13.5px] font-bold">
          <span>送る相手（{selectedIds.length}人）</span>
          <button
            type="button"
            onClick={clearAll}
            className="border-border text-muted hover:bg-mist rounded-[9px] border bg-white px-[13px] py-[7px] text-[13px] font-bold"
          >
            すべて解除
          </button>
        </div>
        <div className="flex flex-wrap gap-[8px]">
          {selectedMembers.length ? (
            selectedMembers.map((m) => (
              <span
                key={m.id}
                className="bg-page border-border text-text inline-flex items-center gap-[8px] rounded-full border py-[5px] pr-[6px] pl-[14px] text-[13.5px] font-semibold"
              >
                {m.posse} {m.term} {m.name}
                <button
                  type="button"
                  aria-label="外す"
                  onClick={() => toggleMember(m.id, false)}
                  className="border-border text-muted hover:bg-red flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[var(--color-border)] hover:text-white"
                >
                  <CloseIcon className="h-[12px] w-[12px]" />
                </button>
              </span>
            ))
          ) : (
            <span className="text-muted text-[13.5px]">
              まだ誰も選ばれていません。
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default OutboxDmPicker;
