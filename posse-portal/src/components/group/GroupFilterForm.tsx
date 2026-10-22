"use client";

// グループ一覧の検索フォーム本体（元HTML の #filter-form / buildFilterForm / readForm）。
//   フリーワード（全モード共通）
//   ターム（本部のみ・複数選択チップ） … 元HTML の 熱中ターム / 結束ターム（+ 熱中ターム①②③）を再現
//   種別（本部のみ・複数選択チップ）   … 定例グループ / 臨時イベント
//   グループの期間（全モード共通・date レンジ）… 指定期間と重なるグループを表示
//   アクション … 「条件をクリア」/「検索する」
//
// 入力値はこのコンポーネントの下書き state で保持し、
//   「検索する」 → onApply(applied) で確定値を親へ渡す（元HTML applyFilters）。
//   「条件をクリア」 → 下書きを空にし onClear（元HTML clearFilters）。
//
// モード・タブが変わると候補（ターム）も変わるため、親（GroupListPage）が
// key={`${mode}-${tab}`} でこのフォームを作り直し、下書きを初期化する。

import { useId, useState } from "react";
import type { TreeNode, GroupType } from "@/types/group";
import { type AppliedFilter } from "@/lib/dummy/groupList.filter";

// 種別ラベル（元HTML TYPE_LABEL）。
const TYPE_LABEL: Record<GroupType, string> = {
  regular: "定例グループ",
  event: "臨時イベント",
};

type GroupFilterFormProps = {
  // 現在のモードが本部かどうか（ターム・種別チップの表示切り替え）。
  isHq: boolean;
  // 現在モード・タブのルートノード（ターム候補の生成元）。
  rootNodes: TreeNode[];
  // 「検索する」で確定した条件を親へ通知する（元HTML applyFilters）。
  onApply: (applied: AppliedFilter) => void;
  // 「条件をクリア」（元HTML clearFilters）。
  onClear: () => void;
};

// ターム候補チップ（id, label）。
type TermChip = { id: string; label: string };

// 下書き（UI の生の入力値）。
type DraftState = {
  keyword: string;
  tops: Set<string>;
  types: Set<GroupType>;
  from: string; // "YYYY-MM-DD"（input[type=date] の値）
  to: string;
};

const EMPTY_DRAFT: DraftState = {
  keyword: "",
  tops: new Set<string>(),
  types: new Set<GroupType>(),
  from: "",
  to: "",
};

// ターム候補を作る（元HTML buildFilterForm の termChips をそのまま再現）。
//   元HTML: ルート直下フォルダ「熱中ターム」「結束ターム」をチップに。
//           熱中ターム（termChips=true）は、その配下クラスを「熱中ターム①②③」として展開。
// 本データでは 熱中 / 結束 フォルダがこれに対応し、熱中直下の ① ② ③ を展開する。
// id は現タブのツリー（groups は "f*"、archive は "a:f*"）に合わせて rootNodes から解決する。
function buildTermChips(rootNodes: TreeNode[]): TermChip[] {
  type FolderLike = Extract<TreeNode, { kind: "folder" }>;
  const topFolders = rootNodes.filter(
    (n): n is FolderLike => n.kind === "folder",
  );
  // アーカイブタブはトップが「年度（2026）」フォルダのため、その配下を見て 熱中/結束 を探す。
  // グループタブは 熱中/結束 がそのままトップにある。
  const scope: FolderLike[] = topFolders.flatMap((f) =>
    /^\d{4}$/.test(f.name)
      ? f.children.filter((c): c is FolderLike => c.kind === "folder")
      : [f],
  );
  // 元HTML の 熱中ターム / 結束ターム に対応するフォルダ（名前で判定）。
  const termFolders = scope.filter(
    (f) => f.name === "熱中" || f.name === "結束",
  );
  const chips: TermChip[] = [];
  for (const f of termFolders) {
    chips.push({ id: f.id, label: `${f.name}ターム` });
    // 熱中ターム（元HTML termChips）… 配下クラス ① ② ③ を「熱中ターム①」等で展開。
    if (f.name === "熱中") {
      f.children
        .filter(
          (c): c is FolderLike => c.kind === "folder" && /^[①②③]$/.test(c.name),
        )
        .forEach((c) =>
          chips.push({ id: c.id, label: `${f.name}ターム${c.name}` }),
        );
    }
  }
  return chips;
}

// 下書き → 確定条件（元HTML readForm）。from>to の逆転は入れ替え、"-" を "/" へ正規化。
function draftToApplied(draft: DraftState): AppliedFilter {
  let { from, to } = draft;
  if (from && to && from > to) {
    [from, to] = [to, from];
  }
  return {
    terms: draft.keyword.trim().toLowerCase().split(/\s+/).filter(Boolean),
    tops: new Set(draft.tops),
    types: new Set(draft.types),
    from: from.replace(/-/g, "/"),
    to: to.replace(/-/g, "/"),
  };
}

function GroupFilterForm({
  isHq,
  rootNodes,
  onApply,
  onClear,
}: GroupFilterFormProps) {
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const keywordId = useId();
  const fromId = useId();
  const toId = useId();

  const termChips = buildTermChips(rootNodes);

  // ターム chip トグル。
  const toggleTop = (id: string) => {
    setDraft((prev) => {
      const next = new Set(prev.tops);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, tops: next };
    });
  };

  // 種別 chip トグル。
  const toggleType = (type: GroupType) => {
    setDraft((prev) => {
      const next = new Set(prev.types);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return { ...prev, types: next };
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onApply(draftToApplied(draft));
  };

  const handleClear = () => {
    setDraft({
      keyword: "",
      tops: new Set<string>(),
      types: new Set<GroupType>(),
      from: "",
      to: "",
    });
    onClear();
  };

  // チップ（共通見た目。元: .chip-check）。
  const chip = (
    key: string,
    checked: boolean,
    label: string,
    onChange: () => void,
  ) => (
    <label key={key} className="relative inline-flex cursor-pointer">
      <input
        type="checkbox"
        className="peer absolute h-0 w-0 opacity-0"
        checked={checked}
        onChange={onChange}
      />
      <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue peer-focus-visible:outline-brand inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
        {label}
      </span>
    </label>
  );

  return (
    // 元: .filter-body（flex-col / gap:16px / padding-top:18px）
    <form
      className="flex flex-col gap-[16px] pt-[18px]"
      onSubmit={handleSubmit}
    >
      {/* フリーワード */}
      <div className="flex items-start gap-[24px] max-[760px]:flex-col max-[760px]:gap-[6px]">
        <label
          htmlFor={keywordId}
          className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold max-[760px]:w-auto max-[760px]:pt-0"
        >
          フリーワード
        </label>
        <div className="min-w-0 flex-1">
          <input
            id={keywordId}
            type="text"
            value={draft.keyword}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, keyword: e.target.value }))
            }
            placeholder="グループ名・説明・フォルダ名から検索（スペースで複数指定）"
            className="border-border text-text focus:border-brand placeholder:text-disabled h-[38px] w-full max-w-[720px] rounded-[10px] border bg-white px-[14px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
          />
        </div>
      </div>

      {/* ターム（本部のみ） */}
      {isHq && termChips.length > 0 && (
        <div className="flex items-start gap-[24px] max-[760px]:flex-col max-[760px]:gap-[6px]">
          <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold max-[760px]:w-auto max-[760px]:pt-0">
            ターム
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-[8px]">
              {termChips.map((t) =>
                chip(t.id, draft.tops.has(t.id), t.label, () =>
                  toggleTop(t.id),
                ),
              )}
            </div>
          </div>
        </div>
      )}

      {/* 種別（本部のみ） */}
      {isHq && (
        <div className="flex items-start gap-[24px] max-[760px]:flex-col max-[760px]:gap-[6px]">
          <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold max-[760px]:w-auto max-[760px]:pt-0">
            種別
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-[8px]">
              {(Object.keys(TYPE_LABEL) as GroupType[]).map((type) =>
                chip(type, draft.types.has(type), TYPE_LABEL[type], () =>
                  toggleType(type),
                ),
              )}
            </div>
          </div>
        </div>
      )}

      {/* グループの期間（全モード共通） */}
      <div className="flex items-start gap-[24px] max-[760px]:flex-col max-[760px]:gap-[6px]">
        <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold max-[760px]:w-auto max-[760px]:pt-0">
          グループの期間
        </div>
        <div className="min-w-0 flex-1">
          {/* 元: .date-range（SP は入力が flex-1 で全幅 / PC は width:170px） */}
          <div className="text-muted flex w-full items-center gap-[6px] max-[760px]:w-full min-[760px]:flex-wrap min-[760px]:gap-[10px]">
            <input
              id={fromId}
              type="date"
              aria-label="期間（開始）"
              value={draft.from}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, from: e.target.value }))
              }
              className="border-border text-text focus:border-brand h-[38px] min-w-0 flex-1 rounded-[10px] border bg-white px-[10px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none min-[760px]:w-[170px] min-[760px]:flex-none min-[760px]:px-[14px]"
            />
            <span>〜</span>
            <input
              id={toId}
              type="date"
              aria-label="期間（終了）"
              value={draft.to}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, to: e.target.value }))
              }
              className="border-border text-text focus:border-brand h-[38px] min-w-0 flex-1 rounded-[10px] border bg-white px-[10px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none min-[760px]:w-[170px] min-[760px]:flex-none min-[760px]:px-[14px]"
            />
          </div>
          {/* 元: .filter-hint */}
          <p className="text-muted mt-[6px] text-[12px]">
            指定した期間と重なっているグループを表示します。
          </p>
        </div>
      </div>

      {/* アクション（元SP .filter-actions: クリア flex-1 / 検索 flex-2。PC は右寄せ + 上border） */}
      <div className="border-border flex gap-[8px] pt-[6px] min-[760px]:justify-end min-[760px]:gap-[10px] min-[760px]:border-t min-[760px]:pt-[16px]">
        <button
          type="button"
          onClick={handleClear}
          className="border-sky-blue text-brand min-[760px]:border-border min-[760px]:text-text min-[760px]:hover:bg-mist h-[38px] flex-1 rounded-[10px] border bg-white text-[13px] font-bold min-[760px]:h-auto min-[760px]:flex-none min-[760px]:rounded-[8px] min-[760px]:px-[20px] min-[760px]:py-[9px] min-[760px]:text-[14px]"
        >
          条件をクリア
        </button>
        <button
          type="submit"
          className="bg-brand hover:bg-ocean h-[38px] flex-[2] rounded-[10px] text-[13px] font-bold text-white min-[760px]:h-auto min-[760px]:flex-none min-[760px]:rounded-[8px] min-[760px]:px-[26px] min-[760px]:py-[9px] min-[760px]:text-[14px]"
        >
          検索する
        </button>
      </div>
    </form>
  );
}

export default GroupFilterForm;
