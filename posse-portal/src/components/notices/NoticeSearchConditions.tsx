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
import {
  type NoticeFilterCriteria,
  EMPTY_NOTICE_FILTER,
  countActiveConditions,
} from "@/types/noticeFilter";
import { GroupListItem } from "@/types/group";

type NoticeSearchConditionsProps = {
  groups: GroupListItem[];
  // 「検索する」／「条件をクリア」で確定した条件を親へ通知する。
  onApply: (criteria: NoticeFilterCriteria) => void;
};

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

function NoticeSearchConditions({
  groups,
  onApply,
}: NoticeSearchConditionsProps) {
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
    // 元PC: .card-section.over-hero.filter-card（半透明白 + blur / shadow-sky / p22）
    // SP  : 元SP .card（白 / 角丸16 / shadow-sky / padding:4px 18px）
    <section className="border-border relative z-[1] flex min-w-0 flex-col overflow-hidden rounded-[16px] border bg-white px-[18px] py-[4px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] lg:bg-white/90 lg:p-[22px] lg:backdrop-blur-[8px]">
      {/* 開閉トグル（元: .filter-toggle / SP は min-h:44px） */}
      <button
        type="button"
        className="text-text flex min-h-[44px] w-full items-center gap-[8px] text-left lg:min-h-0 lg:gap-[10px]"
        aria-expanded={isOpen}
        aria-controls={collapseId}
        onClick={() => setIsOpen((v) => !v)}
      >
        {/* フィルタ（スライダー）アイコン（元: .ft-icon。SP 20px / PC 22px brand） */}
        <svg
          className="text-brand h-[20px] w-[20px] shrink-0 lg:h-[22px] lg:w-[22px]"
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

        {/* タイトル（元SP .ft-title 15px / 元PC 17px） */}
        <span className="flex-1 text-[15px] font-bold lg:flex-none lg:text-[17px]">
          検索条件
        </span>

        {/* 有効条件数バッジ（元: .filter-active-count。0 のときは非表示） */}
        {activeCount > 0 && (
          <span className="bg-brand inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] px-[6px] text-[12px] font-extrabold text-white">
            {activeCount}
          </span>
        )}

        {/* 右端の状態表示（元: .ft-state「開く/閉じる」+ シェブロン） */}
        <span className="text-brand ml-auto inline-flex items-center gap-[2px] text-[12px] font-bold lg:ml-auto lg:gap-[6px] lg:text-[13px]">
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
        className="ease grid transition-[grid-template-rows] duration-[250ms]"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        {/* 元: .filter-collapse-inner（overflow:hidden / visibility 切替） */}
        <div
          className="min-h-0 overflow-hidden"
          style={{ visibility: isOpen ? "visible" : "hidden" }}
        >
          {/* 元: .filter-body（flex-col / SP gap:14px pt:6 pb:12 / PC gap:18px pt:20） */}
          <form
            className="flex flex-col gap-[14px] pt-[6px] pb-[12px] lg:gap-[18px] lg:pt-[20px] lg:pb-0"
            onSubmit={handleSubmit}
          >
            {/* 行: グループ（chips） */}
            <div className="flex flex-col gap-[6px] lg:flex-row lg:items-start lg:gap-[24px]">
              <div className="text-muted text-[12px] font-bold lg:text-text lg:w-[104px] lg:shrink-0 lg:pt-[7px] lg:text-[14px]">
                グループ
              </div>
              <div className="min-w-0 flex-1">
                {/* 元: .chip-group（flex-wrap / gap:8px） */}
                <div className="flex flex-wrap gap-[8px]">
                  {groups.map((group) => {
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
                          #{group.hashtag}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 行: フリーワード */}
            <div className="flex flex-col gap-[6px] lg:flex-row lg:items-start lg:gap-[24px]">
              <label
                htmlFor={keywordId}
                className="text-muted text-[12px] font-bold lg:text-text lg:w-[104px] lg:shrink-0 lg:pt-[7px] lg:text-[14px]"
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
                  className="border-border text-text focus:border-brand placeholder:text-disabled bg-page h-[40px] w-full rounded-[10px] border px-[12px] text-[16px] focus:bg-white focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none lg:h-[38px] lg:max-w-[720px] lg:bg-white lg:px-[14px] lg:text-[14px]"
                />
              </div>
            </div>

            {/* 行: 発信日（date レンジ） */}
            <div className="flex flex-col gap-[6px] lg:flex-row lg:items-start lg:gap-[24px]">
              <div className="text-muted text-[12px] font-bold lg:text-text lg:w-[104px] lg:shrink-0 lg:pt-[7px] lg:text-[14px]">
                発信日
              </div>
              <div className="min-w-0 flex-1">
                {/* 元: .date-range（SP は入力が flex-1 で全幅 / PC は width:170px） */}
                <div className="text-muted flex w-full items-center gap-[6px] lg:flex-wrap lg:gap-[10px]">
                  <input
                    id={fromId}
                    type="date"
                    aria-label="発信日（開始）"
                    value={draft.from}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, from: e.target.value }))
                    }
                    className="border-border text-body-text focus:border-brand bg-page h-[36px] min-w-0 flex-1 rounded-[10px] border px-[8px] text-[13px] focus:bg-white focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none lg:h-[38px] lg:w-[170px] lg:flex-none lg:bg-white lg:px-[14px] lg:text-[14px]"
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
                    className="border-border text-body-text focus:border-brand bg-page h-[36px] min-w-0 flex-1 rounded-[10px] border px-[8px] text-[13px] focus:bg-white focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none lg:h-[38px] lg:w-[170px] lg:flex-none lg:bg-white lg:px-[14px] lg:text-[14px]"
                  />
                </div>
              </div>
            </div>

            {/* 行: その他（未読のみ / お気に入りのみ） */}
            <div className="flex flex-col gap-[6px] lg:flex-row lg:items-start lg:gap-[24px]">
              <div className="text-muted text-[12px] font-bold lg:text-text lg:w-[104px] lg:shrink-0 lg:pt-[7px] lg:text-[14px]">
                その他
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap gap-[6px] lg:gap-[8px]">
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

            {/* アクション（元SP .filter-actions: クリア flex-1 / 検索 flex-2。PC は右寄せ + 上border） */}
            <div className="flex gap-[8px] lg:justify-end lg:gap-[10px] lg:border-t lg:border-border lg:pt-[18px]">
              <button
                type="button"
                onClick={handleClear}
                className="border-sky-blue text-brand h-[38px] flex-1 rounded-[10px] border bg-white text-[13px] font-bold lg:border-border lg:text-text lg:hover:bg-mist lg:h-auto lg:flex-none lg:rounded-[8px] lg:px-[20px] lg:py-[9px] lg:text-[14px]"
              >
                条件をクリア
              </button>
              <button
                type="submit"
                className="bg-brand hover:bg-ocean h-[38px] flex-[2] rounded-[10px] text-[13px] font-bold text-white lg:h-auto lg:flex-none lg:rounded-[8px] lg:px-[26px] lg:py-[9px] lg:text-[14px]"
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

export default NoticeSearchConditions;
