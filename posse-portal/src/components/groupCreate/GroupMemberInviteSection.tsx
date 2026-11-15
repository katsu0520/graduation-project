"use client";

// グループ作成タブの「メンバーを招待」カード（元HTML buildPage の3枚目 .card-section）。
//   名前で探す／詳細条件（所属POSSE・期・ロール）／表示中のすべてを招待／個別の招待
//   個別・一括の編集権限／選択済みメンバーのチップ（個別解除・すべて解除）
// 招待したメンバー（members）は親（GroupCreateForm）が持つ。検索語・条件・パネル開閉はこのカード内で持つ。
// 入力チェックとエラー表示は Issue6 で追加する。
//
// 元HTMLとの違い:
//   名簿（getMemberCandidates）にメールアドレスとフェーズが無いため、
//   検索は名前のみ、詳細条件の「フェーズ」は「期」に置き換えている（お知らせ作成の DM 選びと同じ扱い）。

import { useEffect, useId, useMemo, useRef, useState } from "react";
import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import { FieldError } from "@/components/groupCreate/formParts";
import { SectionIcon } from "@/components/groupCreate/icons";
import { HONBU_ROLE_NAME, SAVARI_ROLE_NAME } from "@/lib/constants";
import type { GroupMemberInput } from "@/types/group";
import type { MemberCandidate } from "@/types/profile";

// 詳細条件で選べるロール（元HTML ROLES）。
const ROLE_OPTIONS = [HONBU_ROLE_NAME, SAVARI_ROLE_NAME];

const periodLabel = (periodId: number) => `${periodId.toFixed(1)}期生`;

type Filter = {
  q: string;
  className: string[];
  period: number[];
  role: string[];
};
const EMPTY_FILTER: Filter = { q: "", className: [], period: [], role: [] };

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// ロールのタグ（元: .tag { inline-flex / h:24px / padding:0 10px / radius:6px / 12px / 700 }
//   .tag.honbu { bg:#fef3c7 / #92400e }  .tag.sabari { bg:#e0f2fe / #075985 }）
function RoleTag({ role }: { role: string }) {
  const color =
    role === HONBU_ROLE_NAME
      ? "bg-[#FEF3C7] text-[#92400E]"
      : "bg-[#E0F2FE] text-[#075985]";
  return (
    <span
      className={`inline-flex h-[24px] shrink-0 items-center rounded-[6px] px-[10px] text-[12px] font-bold whitespace-nowrap ${color}`}
    >
      {role}
    </span>
  );
}

// 詳細条件のチップ（元: .chip-check span { inline-flex / gap:6px / padding:6px 13px / radius:999px /
//   border:1px solid #E3EDF4 / bg:#fff / 13px / 600 / #718096 / transition .12s }
//   :hover { border:#BFE7FA }  :checked { bg:#E3F3FD / border:#1683D8 / #1683D8 }
//   :focus-visible { outline:2px solid #1683D8 / offset:2px }）
function FilterChip({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="group relative inline-flex cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute size-0 opacity-0"
      />
      <span
        className={`inline-flex items-center gap-[6px] rounded-[999px] border border-solid px-[13px] py-[6px] text-[13px] leading-[normal] font-semibold transition-[background-color,border-color,color] duration-[120ms] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1683D8] peer-focus-visible:outline-solid ${
          checked
            ? "border-[#1683D8] bg-[#E3F3FD] text-[#1683D8]"
            : "border-[#E3EDF4] bg-[#FFFFFF] text-[#718096] group-hover:border-[#BFE7FA]"
        }`}
      >
        {label}
      </span>
    </label>
  );
}

// 元: .btn-small { h:34px / border:1px solid #E3EDF4 / bg:#fff / radius:9px / padding:0 13px / 700 / 13px / #1683D8 }
//     :hover { bg:#E3F3FD / border:#BFE7FA }  .gray { #718096 }
const btnSmallClass =
  "h-[34px] cursor-pointer rounded-[9px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[13px] text-[13px] leading-[normal] font-bold hover:border-[#BFE7FA] hover:bg-[#E3F3FD]";

type GroupMemberInviteSectionProps = {
  candidates: MemberCandidate[];
  // 招待したメンバー（招待した順）。canPost が編集権限。
  members: GroupMemberInput[];
  onChange: (members: GroupMemberInput[]) => void;
  onToast: (message: string) => void;
  // 入力チェックのエラー（1人も招待していないとき）。
  error?: string;
};

function GroupMemberInviteSection({
  candidates,
  members,
  onChange,
  onToast,
  error,
}: GroupMemberInviteSectionProps) {
  const searchId = useId();
  const [filter, setFilter] = useState<Filter>(EMPTY_FILTER);
  const [panelOpen, setPanelOpen] = useState(false);
  const selAllRef = useRef<HTMLInputElement>(null);

  // 詳細条件の選択肢（名簿から重複を除いて作る）。
  const classOptions = useMemo(
    () => [...new Set(candidates.map((m) => m.className))],
    [candidates],
  );
  const periodOptions = useMemo(
    () => [...new Set(candidates.map((m) => m.periodId))].sort((a, b) => a - b),
    [candidates],
  );

  // 絞り込み後の名簿（元HTML applyFilters）。
  const filtered = useMemo(() => {
    const q = filter.q.trim().toLowerCase();
    return candidates.filter(
      (m) =>
        (!q || m.name.toLowerCase().includes(q)) &&
        (!filter.className.length || filter.className.includes(m.className)) &&
        (!filter.period.length || filter.period.includes(m.periodId)) &&
        (!filter.role.length ||
          m.roleNames.some((r) => filter.role.includes(r))),
    );
  }, [candidates, filter]);

  const invited = useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );
  const candidateById = useMemo(
    () => new Map(candidates.map((m) => [m.id, m])),
    [candidates],
  );

  const editCount = members.filter((m) => m.canPost).length;
  const allShown =
    filtered.length > 0 && filtered.every((m) => invited.has(m.id));
  const someShown = filtered.some((m) => invited.has(m.id));

  // 「表示中のすべてを招待する」の途中状態（indeterminate は属性ではないため DOM に設定する）。
  useEffect(() => {
    if (selAllRef.current)
      selAllRef.current.indeterminate = !allShown && someShown;
  }, [allShown, someShown]);

  // 個別の招待・解除（元HTML toggleInvite）。招待した時点では閲覧のみ。
  const toggleInvite = (id: string, on: boolean) => {
    if (on) {
      if (!invited.has(id))
        onChange([...members, { userId: id, canPost: false }]);
    } else {
      onChange(members.filter((m) => m.userId !== id));
    }
  };

  // 個別の編集権限（元HTML setEdit）。
  const setEdit = (id: string, on: boolean) =>
    onChange(members.map((m) => (m.userId === id ? { ...m, canPost: on } : m)));

  // 表示中のすべてを招待・解除（元HTML selectAllShown）。
  const selectAllShown = (on: boolean) => {
    const shownIds = new Set(filtered.map((m) => m.id));
    if (on) {
      const added = filtered
        .filter((m) => !invited.has(m.id))
        .map((m) => ({ userId: m.id, canPost: false }));
      onChange([...members, ...added]);
    } else {
      onChange(members.filter((m) => !shownIds.has(m.userId)));
    }
  };

  // 招待した人全員の編集権限を付ける／外す（元HTML bulkEdit）。
  const bulkEdit = (on: boolean) => {
    if (!members.length) {
      onToast("先に招待するメンバーを選んでください");
      return;
    }
    onChange(members.map((m) => ({ ...m, canPost: on })));
    onToast(
      on
        ? `${members.length}人に編集権限を付けました`
        : `${members.length}人の編集権限を外しました`,
    );
  };

  const toggleFilterValue = <K extends "className" | "period" | "role">(
    key: K,
    value: Filter[K][number],
    on: boolean,
  ) =>
    setFilter((prev) => {
      const list = prev[key] as Filter[K][number][];
      const next = on ? [...list, value] : list.filter((v) => v !== value);
      return { ...prev, [key]: next };
    });

  return (
    <GroupCreateSection
      icon={<SectionIcon name="users" />}
      title="メンバーを招待"
      description="チェックを入れた人だけが、このグループを見られます。「編集権限」を付けた人は、お知らせの発信やグループの設定変更もできます。"
    >
      <div data-field="members" className="flex min-w-0 flex-col gap-[7px]">
        {/* 元: .search-row { flex / items-center / gap:10px / wrap } */}
        <div className="flex flex-wrap items-center gap-[10px]">
          {/* 元: .m-search { flex:1 / min-w:220px / gap:8px / border:1px solid #E3EDF4 / radius:12px / bg:#fff / h:44px / padding:0 14px }
                 :focus-within { border:#1683D8 / shadow:0 0 0 3px rgba(22,131,216,.12) } svg { 18px / #718096 } */}
          <div className="flex h-[44px] min-w-[220px] flex-1 items-center gap-[8px] rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[14px] focus-within:border-[#1683D8] focus-within:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]">
            <svg
              {...svgProps}
              strokeWidth={2}
              className="size-[18px] shrink-0 text-[#718096]"
            >
              <path d="m21 21-4.34-4.34" />
              <circle cx="11" cy="11" r="8" />
            </svg>
            <label htmlFor={searchId} className="sr-only">
              名前で探す
            </label>
            <input
              id={searchId}
              type="text"
              placeholder="名前で探す"
              value={filter.q}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, q: e.target.value }))
              }
              className="min-w-0 flex-1 border-none bg-transparent text-[15px] text-[#17324D] placeholder:text-[#757575] focus:outline-none"
            />
          </div>
          {/* 元: .btn-ghost { inline-flex / gap:6px / h:44px / padding:0 16px / radius:12px / border:1px solid #E3EDF4 / bg:#fff /
                  700 / 14px / #334155 } :hover { border:#BFE7FA / bg:#F5FAFE }
                 .on { border:#1683D8 / #1683D8 / bg:#E3F3FD }  svg { 16px / transition .2s / .on で rotate(180deg) } */}
          <button
            type="button"
            aria-expanded={panelOpen}
            onClick={() => setPanelOpen((v) => !v)}
            className={`inline-flex h-[44px] cursor-pointer items-center gap-[6px] rounded-[12px] border border-solid px-[16px] text-[14px] leading-[normal] font-bold ${
              panelOpen
                ? "border-[#1683D8] bg-[#E3F3FD] text-[#1683D8]"
                : "border-[#E3EDF4] bg-[#FFFFFF] text-[#334155] hover:border-[#BFE7FA] hover:bg-[#F5FAFE]"
            }`}
          >
            詳細条件
            <svg
              {...svgProps}
              strokeWidth={2.4}
              className={`size-[16px] transition-transform duration-200 ${panelOpen ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {/* 元: .result-count { 13.5px / #718096 / 600 / nowrap } */}
          <span className="text-[13.5px] font-semibold whitespace-nowrap text-[#718096]">
            {filtered.length} 件
          </span>
        </div>

        {/* 元: .fold { grid / rows:0fr → 1fr / transition .22s } > .fold-in { overflow:hidden / min-h:0 } */}
        <div
          className={`grid transition-[grid-template-rows] duration-[220ms] ease-in-out ${
            panelOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden" inert={!panelOpen}>
            {/* 元: .filter-panel { border:1px solid #E3EDF4 / radius:12px / padding:14px 18px / bg:#FBFDFF / flex-col / gap:12px / mt:2px } */}
            <div className="mt-[2px] flex flex-col gap-[12px] rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FBFDFF] px-[18px] py-[14px]">
              {(
                [
                  {
                    label: "所属POSSE",
                    chips: classOptions.map((v) => (
                      <FilterChip
                        key={v}
                        label={v}
                        checked={filter.className.includes(v)}
                        onChange={(on) => toggleFilterValue("className", v, on)}
                      />
                    )),
                  },
                  {
                    label: "期",
                    chips: periodOptions.map((v) => (
                      <FilterChip
                        key={v}
                        label={periodLabel(v)}
                        checked={filter.period.includes(v)}
                        onChange={(on) => toggleFilterValue("period", v, on)}
                      />
                    )),
                  },
                  {
                    label: "ロール",
                    chips: ROLE_OPTIONS.map((v) => (
                      <FilterChip
                        key={v}
                        label={v}
                        checked={filter.role.includes(v)}
                        onChange={(on) => toggleFilterValue("role", v, on)}
                      />
                    )),
                  },
                ] as const
              ).map((row) => (
                // 元: .frow { flex / items-start / gap:14px }（820px 以下は縦並び・gap:6px）
                //     .flabel { w:92px / shrink-0 / pt:7px / 13px / 700 / #718096 }  .fchips { flex / wrap / gap:8px }
                <div
                  key={row.label}
                  className="flex items-start gap-[14px] max-[820px]:flex-col max-[820px]:gap-[6px]"
                >
                  <div className="w-[92px] shrink-0 pt-[7px] text-[13px] font-bold text-[#718096]">
                    {row.label}
                  </div>
                  <div className="flex flex-wrap gap-[8px]">{row.chips}</div>
                </div>
              ))}
              {/* 元: .fpanel-foot { flex / justify-end }  .link-btn.gray { 13px / 700 / #718096 / padding:4px 6px / radius:6px } :hover { bg:#EAF5FB } */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setFilter(EMPTY_FILTER)}
                  className="cursor-pointer rounded-[6px] border-none bg-transparent px-[6px] py-[4px] text-[13px] font-bold text-[#718096] hover:bg-[#EAF5FB]"
                >
                  条件をクリア
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 元: .bulk-bar { flex / items-center / gap:12px / wrap / bg:#F5FAFE / border:1px solid #E3EDF4 / radius:12px / padding:10px 14px } */}
        <div className="flex flex-wrap items-center gap-[12px] rounded-[12px] border border-solid border-[#E3EDF4] bg-[#F5FAFE] px-[14px] py-[10px]">
          {/* 元: .check-label { inline-flex / gap:8px / 700 / 14px / #17324D }  input { 17px / accent:#1683D8 } */}
          <label className="inline-flex cursor-pointer items-center gap-[8px] text-[14px] font-bold text-[#17324D]">
            <input
              ref={selAllRef}
              type="checkbox"
              checked={allShown}
              onChange={(e) => selectAllShown(e.target.checked)}
              className="size-[17px] cursor-pointer accent-[#1683D8]"
            />
            <span>表示中のすべてを招待する（{filtered.length}人）</span>
          </label>
          {/* 元: .bulk-bar .count { 13.5px / 700 / #17324D } */}
          <span className="text-[13.5px] font-bold text-[#17324D]">
            招待中 {members.length} 人
          </span>
          {/* 元: .bulk-bar .sp { ml:auto / flex / gap:6px / wrap / items-center } */}
          <div className="ml-auto flex flex-wrap items-center gap-[6px]">
            <button
              type="button"
              onClick={() => bulkEdit(true)}
              className={`${btnSmallClass} text-[#1683D8]`}
            >
              招待した人に編集権限を付ける
            </button>
            <button
              type="button"
              onClick={() => bulkEdit(false)}
              className={`${btnSmallClass} text-[#718096]`}
            >
              編集権限を外す
            </button>
          </div>
        </div>

        {/* 元: .picker-list { border:1px solid #E3EDF4 / radius:12px / overflow:auto / max-h:430px / bg:#fff } */}
        <div className="max-h-[430px] overflow-auto rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF]">
          {filtered.length ? (
            filtered.map((m) => {
              const inv = invited.get(m.id);
              const roles = m.roleNames.filter((r) => ROLE_OPTIONS.includes(r));
              return (
                // 元: .picker-row { flex / items-center / gap:14px / padding:11px 16px / border-bottom:1px solid #E3EDF4 }
                //     :last-child { border-bottom:none }  .sel { bg:#F4FAFF }（820px 以下は折り返す）
                <div
                  key={m.id}
                  className={`flex items-center gap-[14px] border-b border-solid border-[#E3EDF4] px-[16px] py-[11px] last:border-b-0 max-[820px]:flex-wrap ${
                    inv ? "bg-[#F4FAFF]" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    aria-label={`${m.name}を招待`}
                    checked={Boolean(inv)}
                    onChange={(e) => toggleInvite(m.id, e.target.checked)}
                    className="size-[17px] cursor-pointer accent-[#1683D8]"
                  />
                  {/* 元: .picker-main { flex:1 / min-w:0 / flex-col / gap:2px }
                         .picker-name { 700 / 15px / #17324D }  .picker-meta { 12.5px / #718096 / ellipsis / nowrap } */}
                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="text-[15px] font-bold text-[#17324D]">
                      {m.name}
                    </span>
                    <span className="overflow-hidden text-[12.5px] text-ellipsis whitespace-nowrap text-[#718096]">
                      {m.className} {periodLabel(m.periodId)}
                    </span>
                  </div>
                  {roles.map((r) => (
                    <RoleTag key={r} role={r} />
                  ))}
                  {/* 元: .edit-perm { inline-flex / gap:7px / shrink-0 / 13px / 700 / #1683D8 / border:1px solid #BFE7FA / radius:9px /
                          padding:6px 12px / bg:#fff }
                         .disabled { #AAB7C4 / border:#E3EDF4 / bg:#F5FAFE / cursor:default } input { 17px / accent:#1683D8 } */}
                  <label
                    className={`inline-flex shrink-0 items-center gap-[7px] rounded-[9px] border border-solid px-[12px] py-[6px] text-[13px] font-bold ${
                      inv
                        ? "cursor-pointer border-[#BFE7FA] bg-[#FFFFFF] text-[#1683D8]"
                        : "cursor-default border-[#E3EDF4] bg-[#F5FAFE] text-[#AAB7C4]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(inv?.canPost)}
                      disabled={!inv}
                      onChange={(e) => setEdit(m.id, e.target.checked)}
                      className={`size-[17px] accent-[#1683D8] ${inv ? "cursor-pointer" : "cursor-default"}`}
                    />
                    <span>編集権限</span>
                  </label>
                </div>
              );
            })
          ) : (
            // 元: .empty { padding:30px 20px / center / #718096 / 14px }
            <div className="px-[20px] py-[30px] text-center text-[14px] text-[#718096]">
              条件に合うメンバーがいません
            </div>
          )}
        </div>
        {/* 元HTML の .field.error はこのカードでは枠を変えず、メッセージだけを出す */}
        <FieldError message={error} />
      </div>

      {/* 元: .sel-panel { flex-col / gap:10px } */}
      <div className="flex flex-col gap-[10px]">
        {/* 元: .sel-head { flex / items-center / justify-between / gap:12px / wrap / 13.5px / 700 / #718096 } */}
        <div className="flex flex-wrap items-center justify-between gap-[12px] text-[13.5px] font-bold text-[#718096]">
          <span>
            このグループを見られるメンバー（{members.length}人・うち編集権限{" "}
            {editCount}人）
          </span>
          <button
            type="button"
            onClick={() => onChange([])}
            className={`${btnSmallClass} text-[#718096]`}
          >
            すべて解除
          </button>
        </div>
        {/* 元: .sel-chips { flex / wrap / gap:8px } */}
        <div className="flex flex-wrap gap-[8px]">
          {members.length ? (
            members.map(({ userId, canPost }) => {
              const m = candidateById.get(userId);
              if (!m) return null;
              return (
                // 元: .sel-chip { inline-flex / gap:8px / bg:#F5FAFE / border:1px solid #E3EDF4 / radius:999px /
                //       padding:5px 6px 5px 14px / 13.5px / 600 / #17324D }
                <span
                  key={userId}
                  className="inline-flex items-center gap-[8px] rounded-[999px] border border-solid border-[#E3EDF4] bg-[#F5FAFE] py-[5px] pr-[6px] pl-[14px] text-[13.5px] font-semibold text-[#17324D]"
                >
                  {m.className} {periodLabel(m.periodId)} {m.name}
                  {/* 元: .perm { inline-flex / h:20px / padding:0 8px / radius:6px / 11.5px / 700 / bg:#EAF5FB / #718096 }
                         .perm.edit { bg:#E3F3FD / #1683D8 } */}
                  <span
                    className={`inline-flex h-[20px] items-center rounded-[6px] px-[8px] text-[11.5px] font-bold ${
                      canPost
                        ? "bg-[#E3F3FD] text-[#1683D8]"
                        : "bg-[#EAF5FB] text-[#718096]"
                    }`}
                  >
                    {canPost ? "編集権限" : "閲覧のみ"}
                  </span>
                  {/* 元: .chip-x { 20px / 円 / border:none / bg:#E3EDF4 / #718096 } :hover { bg:#F05B68 / #fff } svg { 12px } */}
                  <button
                    type="button"
                    aria-label={`${m.name}を外す`}
                    onClick={() => toggleInvite(userId, false)}
                    className="flex size-[20px] cursor-pointer items-center justify-center rounded-full border-none bg-[#E3EDF4] text-[#718096] hover:bg-[#F05B68] hover:text-[#FFFFFF]"
                  >
                    <svg {...svgProps} strokeWidth={3} className="size-[12px]">
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </span>
              );
            })
          ) : (
            // 元: .hint-empty { 13.5px / #718096 }
            <span className="text-[13.5px] text-[#718096]">
              まだ誰も招待されていません。
            </span>
          )}
        </div>
      </div>
    </GroupCreateSection>
  );
}

export default GroupMemberInviteSection;
