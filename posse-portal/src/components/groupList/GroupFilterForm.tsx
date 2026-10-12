"use client";

// グループ一覧の検索フォーム本体（元HTML の #filter-form / buildFilterForm / readForm）。
// G6 では基本入力だけ: フリーワード / グループの期間 / アクション（検索・クリア）。
// G7 でターム・種別の複数選択チップを追加し、絞り込みロジック（groupList.filter.ts）に接続する。
//
// 入力値はこのコンポーネントの下書き state で保持し、
//   「検索する」 → onApply(draft) で確定値を親へ渡す（元HTML applyFilters）。
//   「条件をクリア」 → 下書きを空にし onClear（元HTML clearFilters）。

import { useId, useState } from "react";

// G6 時点の検索下書き（G7 でターム/種別を追加予定）。
export type GroupFilterDraft = {
  // フリーワード（生の入力値。語分割・小文字化は絞り込み側で行う）。
  keyword: string;
  // グループの期間（"YYYY-MM-DD"。空文字なら未指定）。
  from: string;
  to: string;
};

export const EMPTY_GROUP_FILTER_DRAFT: GroupFilterDraft = {
  keyword: "",
  from: "",
  to: "",
};

type GroupFilterFormProps = {
  // 「検索する」で確定した下書きを親へ通知する（元HTML applyFilters）。
  onApply: (draft: GroupFilterDraft) => void;
  // 「条件をクリア」（元HTML clearFilters）。
  onClear: () => void;
};

function GroupFilterForm({ onApply, onClear }: GroupFilterFormProps) {
  const [draft, setDraft] = useState<GroupFilterDraft>(EMPTY_GROUP_FILTER_DRAFT);
  const keywordId = useId();
  const fromId = useId();
  const toId = useId();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // from > to の逆転は入れ替える（元HTML readForm）。
    let { from, to } = draft;
    if (from && to && from > to) {
      [from, to] = [to, from];
      setDraft((prev) => ({ ...prev, from, to }));
    }
    onApply({ ...draft, from, to });
  };

  const handleClear = () => {
    setDraft(EMPTY_GROUP_FILTER_DRAFT);
    onClear();
  };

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

      {/* グループの期間 */}
      <div className="flex items-start gap-[24px] max-[760px]:flex-col max-[760px]:gap-[6px]">
        <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold max-[760px]:w-auto max-[760px]:pt-0">
          グループの期間
        </div>
        <div className="min-w-0 flex-1">
          {/* 元: .date-range（flex / gap:10px / 入力 width:170px） */}
          <div className="text-muted flex flex-wrap items-center gap-[10px]">
            <input
              id={fromId}
              type="date"
              aria-label="期間（開始）"
              value={draft.from}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, from: e.target.value }))
              }
              className="border-border text-text focus:border-brand h-[38px] w-[170px] rounded-[10px] border bg-white px-[14px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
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
              className="border-border text-text focus:border-brand h-[38px] w-[170px] rounded-[10px] border bg-white px-[14px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
            />
          </div>
          {/* 元: .filter-hint */}
          <p className="text-muted mt-[6px] text-[12px]">
            指定した期間と重なっているグループを表示します。
          </p>
        </div>
      </div>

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
