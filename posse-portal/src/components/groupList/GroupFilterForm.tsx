"use client";

// グループ一覧の検索フォーム本体（元HTML の #filter-form / buildFilterForm / readForm）。
//   フリーワード（全モード共通）
//   ターム（本部のみ・複数選択チップ） … 現在タブのルート直下フォルダ（POSSE全体 / 結束 / 熱中 / 就活 等）
//   種別（本部のみ・複数選択チップ）   … 定例グループ / 臨時イベント
//   アクション … 「条件をクリア」/「検索する」
//
// ※ シードに期間データが無いため、元HTML の期間欄は設けない（groupList.filter.ts 参照）。
//
// 入力値はこのコンポーネントの下書き state で保持し、
//   「検索する」 → onApply(applied) で確定値を親へ渡す（元HTML applyFilters）。
//   「条件をクリア」 → 下書きを空にし onClear（元HTML clearFilters）。
//
// モード・タブが変わると候補（ターム）も変わるため、親（GroupListPage）が
// key={`${mode}-${tab}`} でこのフォームを作り直し、下書きを初期化する。

import { useId, useState } from "react";
import type { TreeNode, GroupType } from "@/lib/dummy/groupList.data";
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
};

const EMPTY_DRAFT: DraftState = {
  keyword: "",
  tops: new Set<string>(),
  types: new Set<GroupType>(),
};

// ルートノードからターム候補を作る（元HTML buildFilterForm の termChips）。
// 現タブのルート直下フォルダを 1 チップに（POSSE全体 / 結束 / 熱中 / 就活 / 2026 など）。
function buildTermChips(rootNodes: TreeNode[]): TermChip[] {
  return rootNodes
    .filter(
      (n): n is Extract<TreeNode, { kind: "folder" }> => n.kind === "folder",
    )
    .map((folder) => ({ id: folder.id, label: folder.name }));
}

// 下書き → 確定条件（元HTML readForm）。
function draftToApplied(draft: DraftState): AppliedFilter {
  return {
    terms: draft.keyword.trim().toLowerCase().split(/\s+/).filter(Boolean),
    tops: new Set(draft.tops),
    types: new Set(draft.types),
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
    <form className="flex flex-col gap-[16px] pt-[18px]" onSubmit={handleSubmit}>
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

      {/* アクション（元: .filter-actions / 右寄せ / 上border / gap:10px） */}
      <div className="border-border flex justify-end gap-[10px] border-t pt-[16px]">
        <button
          type="button"
          onClick={handleClear}
          className="border-border text-text hover:bg-mist rounded-[8px] border bg-white px-[20px] py-[9px] text-[14px] font-bold"
        >
          条件をクリア
        </button>
        <button
          type="submit"
          className="bg-brand hover:bg-ocean rounded-[8px] px-[26px] py-[9px] text-[14px] font-bold text-white"
        >
          検索する
        </button>
      </div>
    </form>
  );
}

export default GroupFilterForm;
