"use client";

import { useMemo, useState } from "react";
import MemberSearchBar from "./MemberSearchBar";
import MemberFilterPanel from "./MemberFilterPanel";
import MemberBulkBar from "./MemberBulkBar";
import MemberPickerRow from "./MemberPickerRow";
import SelectedMembersPanel from "./SelectedMembersPanel";
import type { InvitedMembersApi } from "../hooks/useInvitedMembers";
import type { RosterMember } from "@/types/roster";

type MemberInviteProps = {
  roster: RosterMember[];
  api: InvitedMembersApi;
  onNotify: (message: string) => void;
};

function MemberInvite({ roster, api, onNotify }: MemberInviteProps) {
  const { invited, invitedIds } = api;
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

  const filteredInvitedIds = filtered
    .filter((m) => invited[m.id])
    .map((m) => m.id);
  const allSelected = filtered.length > 0 && filtered.every((m) => invited[m.id]);
  const someSelected = filtered.some((m) => invited[m.id]);

  const toggleFilterValue = (
    value: string,
    list: string[],
    setList: (next: string[]) => void,
  ) => {
    setList(
      list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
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
    api.bulkSetCanEdit(invitedIds, canEdit);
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
    api.bulkRemove(filteredInvitedIds);
    onNotify(`${filteredInvitedIds.length}人を招待から外しました`);
  };

  const handleClearAll = () => {
    if (invitedIds.length === 0) return;
    api.clearAll();
    onNotify("招待をすべて解除しました");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-[10px] border border-[#e5e8ea] bg-white">
        <MemberSearchBar
          keyword={keyword}
          onKeywordChange={setKeyword}
          resultCount={filtered.length}
          isFilterOpen={isFilterOpen}
          onToggleFilter={() => setIsFilterOpen((prev) => !prev)}
        />
        {isFilterOpen && (
          <MemberFilterPanel
            posseFilter={posseFilter}
            phaseFilter={phaseFilter}
            roleFilter={roleFilter}
            onTogglePosse={(v) =>
              toggleFilterValue(v, posseFilter, setPosseFilter)
            }
            onTogglePhase={(v) =>
              toggleFilterValue(v, phaseFilter, setPhaseFilter)
            }
            onToggleRole={(v) => toggleFilterValue(v, roleFilter, setRoleFilter)}
            onClear={clearFilters}
          />
        )}
      </div>

      <MemberBulkBar
        filteredCount={filtered.length}
        invitedCount={invitedIds.length}
        allSelected={allSelected}
        someSelected={someSelected}
        onToggleSelectAll={(checked) =>
          api.toggleSelectAll(
            filtered.map((m) => m.id),
            checked,
          )
        }
        onBulkSetCanEdit={handleBulkSetCanEdit}
        onBulkRemove={handleBulkRemove}
      />

      <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#e5e8ea]">
        {filtered.length === 0 ? (
          <div className="bg-white p-6 text-center text-sm text-[#8a8a8a]">
            条件に一致するメンバーが見つかりませんでした。
          </div>
        ) : (
          filtered.map((m) => (
            <MemberPickerRow
              key={m.id}
              member={m}
              invited={invited[m.id]}
              onToggle={api.toggleMember}
              onSetCanEdit={api.setCanEdit}
            />
          ))
        )}
      </div>

      <SelectedMembersPanel
        invited={invited}
        invitedIds={invitedIds}
        onRemove={(id) => api.toggleMember(id, false)}
        onClearAll={handleClearAll}
      />
    </div>
  );
}

export default MemberInvite;
