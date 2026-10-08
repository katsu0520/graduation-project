"use client";

// お知らせ一覧の検索条件UI（issue2）。元HTML の .filter-card 一式を再現する。
//
// 構成（元HTML）:
//   .filter-toggle   : フィルタアイコン + 「検索条件」 + 有効条件数バッジ + 「開く/閉じる」 + シェブロン
//   .filter-collapse : grid-template-rows 0fr→1fr のアニメーションで開閉
//   .filter-body     : 4行（グループ chips / フリーワード / 発信日レンジ / その他チェック）
//   .filter-actions  : 「条件をクリア」 + 「検索する」
//
// 入力値はこのコンポーネント内の下書き state で保持し、
//   「検索する」 → onApply(criteria) で確定値を親へ渡す（issue3/4 の絞り込みで使用）。
//   「条件をクリア」 → 下書きを空にし、空条件で onApply する（元HTML clearFilters 相当）。
// 開閉状態（折りたたみ）もこのコンポーネントが持つ。
//
// グループ候補は「アーカイブされていないグループ」のみ（元HTML の GROUPS.filter(!archived)）。
// 配色・余白・角丸は元HTML の値をそのまま使う。

import { useId, useState } from "react";
import { groups } from "@/lib/dummy/groupData";
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
  countActiveConditions,
} from "@/types/noticeFilter";

type NoticeFilterPanelProps = {
  // 「検索する」／「条件をクリア」で確定した条件を親へ通知する。
  onApply: (criteria: NoticeFilterCriteria) => void;
};

// 検索対象にできるグループ（アーカイブ済みは候補から除外。お知らせ自体は一覧に残る）。
const SELECTABLE_GROUPS = groups.filter((g) => !g.archived);

// 下書きフォームの状態（UI の生の入力値）。
type DraftState = {
  groupIds: Set<number>;
  keyword: string;
  from: string;
  to: string;
  unreadOnly: boolean;
  favoriteOnly: boolean;
};

const EMPTY_DRAFT: DraftState = {
  groupIds: new Set<number>(),
  keyword: "",
  from: "",
  to: "",
  unreadOnly: false,
  favoriteOnly: false,
};

// 下書き → 確定条件（NoticeFilterCriteria）へ変換する。
// from > to の逆転は入れ替える（元HTML readForm の並べ替えに相当）。
function draftToCriteria(draft: DraftState): NoticeFilterCriteria {
  let { from, to } = draft;
  if (from && to && from > to) {
    [from, to] = [to, from];
  }
  return {
    groupIds: [...draft.groupIds],
    keyword: draft.keyword.trim(),
    from,
    to,
    unreadOnly: draft.unreadOnly,
    favoriteOnly: draft.favoriteOnly,
  };
}

function NoticeFilterPanel({ onApply }: NoticeFilterPanelProps) {
  // 折りたたみの開閉（元HTML は既定で閉じている）。
  const [isOpen, setIsOpen] = useState(false);
  // 下書き入力（確定は onApply のタイミング）。
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);

  const collapseId = useId();
  const keywordId = useId();
  const fromId = useId();
  const toId = useId();

  // 有効条件数のバッジは「下書き」ではなく、見た目の目安として下書きから数える
  // （元HTML は applied から数えるが、UI 挙動として下書きの状態を即時反映しても齟齬はない）。
  const activeCount = countActiveConditions(draftToCriteria(draft));

  // グループ chip のトグル。
  const toggleGroup = (groupId: number) => {
    setDraft((prev) => {
      const next = new Set(prev.groupIds);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return { ...prev, groupIds: next };
    });
  };

  // 「検索する」: 下書きを確定して親へ通知する。
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onApply(draftToCriteria(draft));
  };

  // 「条件をクリア」: 下書きを空にし、空条件で確定する（元HTML clearFilters）。
  const handleClear = () => {
    setDraft({ ...EMPTY_DRAFT, groupIds: new Set<number>() });
    onApply(EMPTY_NOTICE_FILTER);
  };

  return (
    // 元: .card-section.over-hero.filter-card
    //   over-hero: relative / z-1 / 半透明白 + blur / shadow-sky。filter-card は gap:0。
    <section className="border-border relative z-[1] flex min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
      {/* 開閉トグル（元: .filter-toggle） */}
      <button
        type="button"
        className="text-text flex w-full items-center gap-[10px] text-left"
        aria-expanded={isOpen}
        aria-controls={collapseId}
        onClick={() => setIsOpen((v) => !v)}
      >
        {/* フィルタ（スライダー）アイコン 22px brand（元: .ft-icon） */}
        <svg
          className="text-brand h-[22px] w-[22px] shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="21" x2="14" y1="4" y2="4" />
          <line x1="10" x2="3" y1="4" y2="4" />
          <line x1="21" x2="12" y1="12" y2="12" />
          <line x1="8" x2="3" y1="12" y2="12" />
          <line x1="21" x2="16" y1="20" y2="20" />
          <line x1="12" x2="3" y1="20" y2="20" />
          <line x1="14" x2="14" y1="2" y2="6" />
          <line x1="8" x2="8" y1="10" y2="14" />
          <line x1="16" x2="16" y1="18" y2="22" />
        </svg>

        {/* タイトル（元: .ft-title 17px/700） */}
        <span className="text-[17px] font-bold">検索条件</span>

        {/* 有効条件数バッジ（元: .filter-active-count。0 のときは非表示） */}
        {activeCount > 0 && (
          <span className="bg-brand rounded-[10px] px-[8px] py-[1px] text-[12px] font-extrabold text-white">
            {activeCount}
          </span>
        )}

        {/* 右端の状態表示（元: .ft-state「開く/閉じる」+ シェブロン） */}
        <span className="text-brand ml-auto inline-flex items-center gap-[6px] text-[13px] font-bold">
          <span>{isOpen ? "閉じる" : "開く"}</span>
          <svg
            className={`h-[16px] w-[16px] transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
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
        </span>
      </button>

      {/* 開閉領域（元: .filter-collapse grid-rows 0fr→1fr のアニメーション） */}
      <div
        id={collapseId}
        className="grid transition-[grid-template-rows] duration-[250ms] ease"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        {/* 元: .filter-collapse-inner（overflow:hidden / visibility 切替） */}
        <div
          className="min-h-0 overflow-hidden"
          style={{ visibility: isOpen ? "visible" : "hidden" }}
        >
          {/* 元: .filter-body（flex-col / gap:18px / padding-top:20px） */}
          <form className="flex flex-col gap-[18px] pt-[20px]" onSubmit={handleSubmit}>
            {/* 行: グループ（chips） */}
            <div className="flex items-start gap-[24px]">
              <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold">
                グループ
              </div>
              <div className="min-w-0 flex-1">
                {/* 元: .chip-group（flex-wrap / gap:8px） */}
                <div className="flex flex-wrap gap-[8px]">
                  {SELECTABLE_GROUPS.map((group) => {
                    const checked = draft.groupIds.has(group.id);
                    return (
                      // 元: .chip-check（label 内に隠しチェックボックス + span pill）
                      <label
                        key={group.id}
                        className="relative inline-flex cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          className="peer absolute h-0 w-0 opacity-0"
                          checked={checked}
                          onChange={() => toggleGroup(group.id)}
                        />
                        {/* 元: .chip-check span（未選択は白/ミュート、選択で sky 背景 + brand） */}
                        <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue peer-focus-visible:outline-brand inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                          #{group.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 行: フリーワード */}
            <div className="flex items-start gap-[24px]">
              <label
                htmlFor={keywordId}
                className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold"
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
                  placeholder="題名・本文・発信者名から検索（スペースで複数指定）"
                  className="border-border text-text focus:border-brand placeholder:text-disabled h-[38px] w-full max-w-[720px] rounded-[10px] border bg-white px-[14px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
                />
              </div>
            </div>

            {/* 行: 発信日（date レンジ） */}
            <div className="flex items-start gap-[24px]">
              <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold">
                発信日
              </div>
              <div className="min-w-0 flex-1">
                {/* 元: .date-range（flex / gap:10px / 入力 width:170px） */}
                <div className="text-muted flex flex-wrap items-center gap-[10px]">
                  <input
                    id={fromId}
                    type="date"
                    aria-label="発信日（開始）"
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
                    aria-label="発信日（終了）"
                    value={draft.to}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, to: e.target.value }))
                    }
                    className="border-border text-text focus:border-brand h-[38px] w-[170px] rounded-[10px] border bg-white px-[14px] text-[14px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 行: その他（未読のみ / お気に入りのみ） */}
            <div className="flex items-start gap-[24px]">
              <div className="text-text w-[104px] shrink-0 pt-[7px] text-[14px] font-bold">
                その他
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap gap-[8px]">
                {/* 未読のみ（元: 塗りつぶし円アイコン） */}
                <label className="relative inline-flex cursor-pointer">
                  <input
                    type="checkbox"
                    className="peer absolute h-0 w-0 opacity-0"
                    checked={draft.unreadOnly}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        unreadOnly: e.target.checked,
                      }))
                    }
                  />
                  <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue peer-focus-visible:outline-brand inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    <svg
                      className="h-[14px] w-[14px]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="5" />
                    </svg>
                    未読のみ
                  </span>
                </label>

                {/* お気に入りのみ（元: 星アイコン） */}
                <label className="relative inline-flex cursor-pointer">
                  <input
                    type="checkbox"
                    className="peer absolute h-0 w-0 opacity-0"
                    checked={draft.favoriteOnly}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        favoriteOnly: e.target.checked,
                      }))
                    }
                  />
                  <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue peer-focus-visible:outline-brand inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    <svg
                      className="h-[14px] w-[14px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9z" />
                    </svg>
                    お気に入りのみ
                  </span>
                </label>
              </div>
            </div>

            {/* アクション（元: .filter-actions / 右寄せ / 上border / gap:10px） */}
            <div className="border-border flex justify-end gap-[10px] border-t pt-[18px]">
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
        </div>
      </div>
    </section>
  );
}

export default NoticeFilterPanel;
