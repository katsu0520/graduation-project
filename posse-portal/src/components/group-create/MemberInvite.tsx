"use client";

import { useMemo, useState } from "react";
import type { InvitedMember, RosterMember, RosterRole } from "@/types/roster";

const POSSE_OPTIONS = ["①", "②", "③"];
const PHASE_OPTIONS = [
  "phase1",
  "phase2",
  "phase3",
  "phase4",
  "結束5,6",
  "結束7,8",
];
const ROLE_OPTIONS: RosterRole[] = ["本部", "サバリ", "メンバー"];

function roleTagClass(role: RosterRole): string {
  if (role === "本部") return "bg-[#fef3c7] text-[#92400e]";
  if (role === "サバリ") return "bg-[#e0f2fe] text-[#075985]";
  return "bg-[#f3f4f6] text-[#4b5563]";
}

type MemberInviteProps = {
  roster: RosterMember[];
  invited: Record<string, InvitedMember>;
  onToggleMember: (id: string, checked: boolean) => void;
  onSetCanEdit: (id: string, canEdit: boolean) => void;
  onToggleSelectAll: (ids: string[], checked: boolean) => void;
  onBulkSetCanEdit: (ids: string[], canEdit: boolean) => void;
  onBulkRemove: (ids: string[]) => void;
  onClearAll: () => void;
  onNotify: (message: string) => void;
};

function MemberInvite({
  roster,
  invited,
  onToggleMember,
  onSetCanEdit,
  onToggleSelectAll,
  onBulkSetCanEdit,
  onBulkRemove,
  onClearAll,
  onNotify,
}: MemberInviteProps) {
  const [keyword, setKeyword] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [posseFilter, setPosseFilter] = useState<string[]>([]);
  const [phaseFilter, setPhaseFilter] = useState<string[]>([]);
  const [roleFilter, setRoleFilter] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return roster.filter((m) => {
      const matchKeyword =
        !kw ||
        m.name.toLowerCase().includes(kw) ||
        m.email.toLowerCase().includes(kw);
      const matchPosse =
        posseFilter.length === 0 || posseFilter.includes(m.posse);
      const matchPhase =
        phaseFilter.length === 0 || phaseFilter.includes(m.phase);
      const matchRole = roleFilter.length === 0 || roleFilter.includes(m.role);
      return matchKeyword && matchPosse && matchPhase && matchRole;
    });
  }, [roster, keyword, posseFilter, phaseFilter, roleFilter]);

  const invitedIds = Object.keys(invited);
  const filteredInvitedIds = filtered
    .filter((m) => invited[m.id])
    .map((m) => m.id);
  const allSelected =
    filtered.length > 0 && filtered.every((m) => invited[m.id]);
  const someSelected = filtered.some((m) => invited[m.id]);

  const toggleFilterValue = (
    value: string,
    list: string[],
    setList: (next: string[]) => void,
  ) => {
    setList(
      list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value],
    );
  };

  const clearFilters = () => {
    setKeyword("");
    setPosseFilter([]);
    setPhaseFilter([]);
    setRoleFilter([]);
  };

  const handleBulkSetCanEdit = (canEdit: boolean) => {
    if (invitedIds.length === 0) {
      onNotify("先に招待するメンバーを選択してください");
      return;
    }
    onBulkSetCanEdit(invitedIds, canEdit);
    onNotify(
      canEdit
        ? `${invitedIds.length}人に編集権限を付与しました`
        : `${invitedIds.length}人の編集権限を外しました`,
    );
  };

  const handleBulkRemove = () => {
    if (filteredInvitedIds.length === 0) {
      onNotify("招待中のメンバーがいません");
      return;
    }
    onBulkRemove(filteredInvitedIds);
    onNotify(`${filteredInvitedIds.length}人を招待から外しました`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 検索バー + 詳細条件 */}
      <div className="overflow-hidden rounded-[10px] border border-[#e5e8ea] bg-white">
        <div className="flex items-center gap-3 p-4">
          <div className="flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e5e8ea] bg-[#f7f9fa] px-3.5">
            <span className="shrink-0 text-[#8a8a8a]">🔍</span>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="名前・メールアドレスで検索"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-[#2b2b2b] placeholder:text-[#8a8a8a] outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setIsFilterOpen((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-4 py-2 text-[15px] font-bold ${
              isFilterOpen
                ? "border-[#0071bc] text-[#0071bc]"
                : "border-[#e5e8ea] text-[#2b2b2b]"
            }`}
          >
            <span className="text-[11px]">{isFilterOpen ? "▲" : "▼"}</span>
            詳細条件
          </button>
          <span className="shrink-0 text-sm whitespace-nowrap text-[#6b7280]">
            {filtered.length} 件
          </span>
        </div>

        {isFilterOpen && (
          <div className="flex flex-wrap items-start gap-10 border-t border-[#e5e8ea] px-4 pt-4 pb-5">
            <FilterColumn
              label="所属POSSE"
              options={POSSE_OPTIONS}
              selected={posseFilter}
              onToggle={(v) =>
                toggleFilterValue(v, posseFilter, setPosseFilter)
              }
            />
            <FilterColumn
              label="現在のフェーズ"
              options={PHASE_OPTIONS}
              selected={phaseFilter}
              onToggle={(v) =>
                toggleFilterValue(v, phaseFilter, setPhaseFilter)
              }
            />
            <FilterColumn
              label="ロール（複数選択可）"
              options={ROLE_OPTIONS}
              selected={roleFilter}
              onToggle={(v) => toggleFilterValue(v, roleFilter, setRoleFilter)}
            />
            <button
              type="button"
              onClick={clearFilters}
              className="self-center rounded-lg border border-[#e5e8ea] px-5 py-2.5 text-[15px] font-bold whitespace-nowrap text-[#2b2b2b] hover:bg-[#f0f3f5]"
            >
              条件をクリア
            </button>
          </div>
        )}
      </div>

      {/* 一括操作バー */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#e5e8ea] bg-[#f7f9fa] px-3.5 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#2b2b2b]">
          <input
            type="checkbox"
            className="size-4 accent-[#0071bc]"
            checked={allSelected}
            ref={(el) => {
              if (el) el.indeterminate = !allSelected && someSelected;
            }}
            onChange={(e) =>
              onToggleSelectAll(
                filtered.map((m) => m.id),
                e.target.checked,
              )
            }
          />
          <span>表示中のすべてを招待する（{filtered.length}人）</span>
        </label>
        <div className="h-5 w-px bg-[#e5e8ea]" />
        <span className="text-[13px] text-[#8a8a8a]">
          招待中 {invitedIds.length} 人
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-[#8a8a8a]">
            招待した人へ一括設定：
          </span>
          <button
            type="button"
            onClick={() => handleBulkSetCanEdit(true)}
            className="rounded-md border border-[#0071bc] px-3.5 py-1.5 text-[13px] font-bold text-[#0071bc] hover:bg-[#e5f2fa]"
          >
            編集権限を付ける
          </button>
          <button
            type="button"
            onClick={() => handleBulkSetCanEdit(false)}
            className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
          >
            編集権限を外す
          </button>
          <button
            type="button"
            onClick={handleBulkRemove}
            className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
          >
            招待から外す
          </button>
        </div>
      </div>

      {/* 名簿リスト */}
      <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#e5e8ea]">
        {filtered.length === 0 ? (
          <div className="bg-white p-6 text-center text-sm text-[#8a8a8a]">
            条件に一致するメンバーが見つかりませんでした。
          </div>
        ) : (
          filtered.map((m) => {
            const sel = invited[m.id];
            return (
              <div
                key={m.id}
                className={`flex items-center gap-3 border-b border-[#e5e8ea] px-3.5 py-2.5 last:border-b-0 ${
                  sel ? "bg-[#f4faff]" : "bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-[#0071bc]"
                  checked={Boolean(sel)}
                  onChange={(e) => onToggleMember(m.id, e.target.checked)}
                />
                <div className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#e5f2fa] text-[13px] font-bold text-[#0071bc]">
                  {m.name.charAt(0)}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14.5px] font-semibold text-[#2b2b2b]">
                    {m.name}
                  </span>
                  <span className="text-xs text-[#8a8a8a]">
                    {m.posse} {m.term}・{m.phase}・{m.email}
                  </span>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${roleTagClass(m.role)}`}
                >
                  {m.role}
                </span>
                <label
                  className={`flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13.5px] font-semibold ${
                    sel
                      ? "cursor-pointer border-[#cfe6f5] bg-white text-[#0071bc]"
                      : "cursor-default border-[#eef0f2] bg-[#fafbfd] text-[#b8bdc2]"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="size-[15px] accent-[#0071bc]"
                    checked={sel ? sel.canEdit : false}
                    disabled={!sel}
                    onChange={(e) => onSetCanEdit(m.id, e.target.checked)}
                  />
                  <span>編集権限</span>
                </label>
              </div>
            );
          })
        )}
      </div>

      {/* 選択済みパネル */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-bold text-[#8a8a8a]">
            このグループを見られるメンバー（{invitedIds.length}人）
          </span>
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-md border border-[#e5e8ea] px-3.5 py-1.5 text-[13px] font-bold text-[#6b7280] hover:bg-[#f0f3f5]"
          >
            すべて解除
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {invitedIds.length === 0 ? (
            <span className="text-[13.5px] text-[#8a8a8a]">
              まだ誰も招待されていません。チェックを入れた人だけがこのグループを見られます。
            </span>
          ) : (
            invitedIds.map((id) => {
              const { member, canEdit } = invited[id];
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e5e8ea] bg-[#f7f9fa] py-1.5 pr-2 pl-3.5 text-[13.5px] text-[#2b2b2b]"
                >
                  {member.posse} {member.term} {member.name}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      canEdit
                        ? "bg-[#e5f2fa] text-[#0071bc]"
                        : "bg-[#f3f4f6] text-[#4b5563]"
                    }`}
                  >
                    {canEdit ? "編集権限" : "閲覧のみ"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleMember(id, false)}
                    aria-label="招待から外す"
                    className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-none bg-[#e5e8ea] text-xs text-[#6b7280] hover:bg-[#ff5c5c] hover:text-white"
                  >
                    ✕
                  </button>
                </span>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

type FilterColumnProps = {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
};

function FilterColumn({ label, options, selected, onToggle }: FilterColumnProps) {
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

export default MemberInvite;
