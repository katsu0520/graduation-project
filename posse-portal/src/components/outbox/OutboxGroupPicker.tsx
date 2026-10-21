"use client";

// お知らせ作成のグループ選び（元HTML の groupPicker / renderGroups / gShown / gPanel 一式）。
// 上の「絞り込みバー」と下の「選ぶ一覧」を別の面として見せる（元HTML .gp）。
//
// 機能（N2）:
//   ・グループ名／ハッシュタグでのフリーワード絞り込み（元HTML gf[k].q）
//   ・詳細条件（ハッシュタグチップ。元HTML gPanel）
//   ・複数選択（お知らせは checkbox。元HTML gMulti('n')）
//   ・絞り込み結果の一括選択／解除（元HTML selectAllGroups）
//   ・「すべて見る」（G_LIMIT=8 件を超える分を畳む。元HTML gf[k].more）
//   ・選んだグループのチップ表示・個別解除（元HTML gp-sel / sel-chip）
//
// 役割（本部／サバリ）で選べるグループが変わるため、候補一覧は props で受け取る。
// 選択状態（selected）と変更（onChange）は親（OutboxNoticeForm）が管理する。

import { useId, useMemo, useState } from "react";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { OutboxGroup } from "@/types/outbox";

// これより多いときは、先頭だけ表示して「すべて見る」で開く（元HTML G_LIMIT）。
const G_LIMIT = 8;

type OutboxGroupPickerProps = {
  roleName: string | null;

  groups: OutboxGroup[];
  // 選択中のグループ id 配列。
  selected: number[];
  // 選択変更（次の選択 id 配列を返す）。
  onChange: (next: number[]) => void;
  // 複数選択か（元HTML gMulti。お知らせ=true / バナー=false）。既定 true。
  //   true  : checkbox。一括選択バー・チップの×・「配信するグループ」ラベル。
  //   false : radio。選ぶと置き換え。一括選択なし・チップ×なし・「選んだグループ」ラベル。
  multi?: boolean;
  // エラー枠表示（元HTML .field.error の赤枠相当）。
  hasError?: boolean;
};

// 絞り込み状態（元HTML gf.n）。
type GroupFilterState = {
  q: string;
  tags: string[];
  more: boolean;
};

const EMPTY_FILTER: GroupFilterState = {
  q: "",
  tags: [],
  more: false,
};

// グループの色からインラインスタイル（--t 背景色 / --f 文字色）を作る（元HTML gstyle）。
function groupStyleVars(group: OutboxGroup): React.CSSProperties {
  const color = GROUP_CATEGORY_COLOR[group.category];
  return {
    // tag/chip の背景・文字色に使う CSS 変数。
    ["--t" as string]: color.background,
    ["--f" as string]: color.foreground,
  };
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

// 上向きシェブロン（元HTML I.up）。
function ChevronUp({ className }: { className?: string }) {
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
      <path d="m18 15-6-6-6 6" />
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

function OutboxGroupPicker({
  roleName,
  groups,
  selected,
  onChange,
  multi = true,
  hasError = false,
}: OutboxGroupPickerProps) {
  // 絞り込み状態（元HTML gf.n）。
  const [filter, setFilter] = useState<GroupFilterState>(EMPTY_FILTER);
  // 詳細条件パネルの開閉（元HTML toggleGF）。
  const [panelOpen, setPanelOpen] = useState(false);
  const searchId = useId();

  // ハッシュタグ候補（元HTML gPanel の tags = [...new Set(all.map(g=>g.tag))]）。
  const tagOptions = useMemo(
    () => [...new Set(groups.map((g) => g.hashtag))],
    [groups],
  );

  // 候補が変わってもう存在しないタグが filter に残らないよう整える。
  const activeTags = filter.tags.filter((t) => tagOptions.includes(t));

  // 絞り込み後に表示するグループ（元HTML gShown）。
  const shown = useMemo(() => {
    const q = filter.q.trim().toLowerCase();
    return groups.filter(
      (g) =>
        (!q ||
          g.name.toLowerCase().includes(q) ||
          g.hashtag.toLowerCase().includes(q)) &&
        (!activeTags.length || activeTags.includes(g.hashtag)),
    );
  }, [groups, filter.q, activeTags]);

  // 「すべて見る」で全件、そうでなければ先頭 G_LIMIT 件（元HTML vis）。
  const visible = filter.more ? shown : shown.slice(0, G_LIMIT);
  const conditionCount = activeTags.length;

  // 一括選択の状態（元HTML a / s）。
  const allSelected =
    shown.length > 0 && shown.every((g) => selected.includes(g.id));
  const someSelected = shown.some((g) => selected.includes(g.id));

  // 個別トグル（元HTML gPick('n', id, on)）。
  const toggleGroup = (id: number, on: boolean) => {
    if (!multi) {
      onChange(on ? [id] : []);
      return;
    }
    const set = new Set(selected);
    if (on) set.add(id);
    else set.delete(id);
    onChange([...set]);
  };

  // 絞り込み結果の一括選択／解除（元HTML selectAllGroups）。
  const toggleAll = (on: boolean) => {
    const set = new Set(selected);
    shown.forEach((g) => {
      if (on) set.add(g.id);
      else set.delete(g.id);
    });
    onChange([...set]);
  };

  // ハッシュタグチップのトグル（元HTML gToggle）。
  const toggleTag = (tag: string, on: boolean) => {
    setFilter((prev) => {
      const set = new Set(prev.tags);
      if (on) set.add(tag);
      else set.delete(tag);
      return { ...prev, tags: [...set] };
    });
  };

  const roleLabel = roleName ? `${roleName}：` : "";

  return (
    // 元: .gp（上の絞り込みバー + 下の一覧を別の面として囲む）
    <div className="border-border overflow-hidden rounded-[14px] border bg-white">
      {/* 元: .gp-bar（絞り込みバー。mist 背景 + 下border） */}
      <div className="bg-mist border-border flex flex-wrap items-center gap-[12px] border-b px-[14px] py-[12px]">
        {/* 元: .gp-search（丸い検索ボックス） */}
        <label className="border-sky-blue text-muted focus-within:border-brand flex h-[40px] max-w-[420px] min-w-[220px] flex-1 items-center gap-[8px] rounded-full border bg-white px-[14px] focus-within:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]">
          <SearchIcon className="h-[16px] w-[16px] shrink-0" />
          <input
            id={searchId}
            type="search"
            value={filter.q}
            placeholder="グループ名・ハッシュタグで絞り込み"
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, q: e.target.value }))
            }
            className="text-text min-w-0 flex-1 border-none bg-transparent text-[14px] outline-none"
          />
        </label>

        {/* 詳細条件トグル（元: .gp-bar .btn-ghost） */}
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className={`border-border flex h-[40px] items-center gap-[6px] rounded-[12px] border bg-white px-[16px] text-[14px] font-bold ${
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

        {/* 件数（元: .gp-count） */}
        <span className="text-muted ml-auto text-[12.5px] font-bold">
          {roleLabel}
          {groups.length}件中 {shown.length}件を表示
        </span>
      </div>

      {/* 詳細条件パネル（元: .gp .fold .filter-panel。grid-rows アニメで開閉） */}
      <div
        className="ease grid transition-[grid-template-rows] duration-[220ms]"
        style={{ gridTemplateRows: panelOpen ? "1fr" : "0fr" }}
      >
        <div
          className="min-h-0 overflow-hidden"
          style={{ visibility: panelOpen ? "visible" : "hidden" }}
        >
          {/* 元: .filter-panel（gp 内では border-radius なし・下borderのみ） */}
          <div className="border-border flex flex-col gap-[12px] border-b bg-[#FBFDFF] px-[18px] py-[14px]">
            {/* ハッシュタグ（元: frow + chip-check） */}
            <div className="flex items-start gap-[14px] max-[820px]:flex-col max-[820px]:gap-[6px]">
              <div className="text-muted min-w-[112px] shrink-0 pt-[7px] text-[13px] font-bold whitespace-nowrap">
                ハッシュタグ
              </div>
              <div className="flex flex-1 flex-wrap gap-[8px]">
                {tagOptions.map((tag) => {
                  const checked = activeTags.includes(tag);
                  return (
                    <label
                      key={tag}
                      className="relative inline-flex cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        className="peer absolute h-0 w-0 opacity-0"
                        checked={checked}
                        onChange={(e) => toggleTag(tag, e.target.checked)}
                      />
                      <span className="border-border text-muted peer-checked:bg-sky peer-checked:border-brand peer-checked:text-brand hover:border-sky-blue inline-flex items-center gap-[6px] rounded-full border bg-white px-[13px] py-[6px] text-[13px] font-semibold transition-colors">
                        #{tag}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 条件クリア（元: .fpanel-foot） */}
            <div className="flex justify-end">
              <button
                type="button"
                className="text-muted hover:bg-mist rounded-[6px] px-[6px] py-[4px] text-[13px] font-bold"
              >
                条件をクリア
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 本体（元: .gp-body） */}
      <div className="pt-[6px]">
        {/* 一括選択（元: .gp-all）。複数選択のときだけ表示。 */}
        {multi && (
          <label className="text-body-text border-border flex cursor-pointer items-center gap-[10px] border-b px-[16px] py-[8px] text-[13.5px] font-bold">
            <input
              type="checkbox"
              className="accent-brand h-[17px] w-[17px]"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = !allSelected && someSelected;
              }}
              onChange={(e) => toggleAll(e.target.checked)}
            />
            <span>絞り込み結果のすべてを選ぶ（{shown.length}件）</span>
          </label>
        )}

        {/* グループ一覧（元: .gp-list。auto-fill grid） */}
        <div
          className={`grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] ${
            filter.more ? "max-h-[440px] overflow-auto" : "overflow-hidden"
          } ${hasError ? "outline-red rounded-[10px] outline outline-[1.5px] outline-offset-[6px]" : ""}`}
          role={multi ? "group" : "radiogroup"}
        >
          {shown.length ? (
            visible.map((g) => {
              const checked = selected.includes(g.id);
              return (
                <label
                  key={g.id}
                  style={groupStyleVars(g)}
                  className={`border-border hover:bg-page relative flex h-[48px] cursor-pointer items-center gap-[12px] border-b bg-white px-[16px] transition-colors ${
                    checked ? "bg-[color-mix(in_srgb,var(--t)_22%,#fff)]" : ""
                  }`}
                >
                  <input
                    type={multi ? "checkbox" : "radio"}
                    name="outbox-group"
                    value={g.id}
                    checked={checked}
                    onChange={(e) => toggleGroup(g.id, e.target.checked)}
                    className="peer absolute h-0 w-0 opacity-0"
                  />
                  {/* 選択の箱（元: .gopt .box。ラジオは丸、チェックは四角） */}
                  <span
                    className={`peer-focus-visible:outline-brand flex h-[20px] w-[20px] shrink-0 items-center justify-center border-2 border-[#C5D3E0] bg-white transition-all peer-checked:border-[var(--f)] peer-checked:bg-[var(--f)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                      multi ? "rounded-[6px]" : "rounded-full"
                    }`}
                  >
                    {checked &&
                      (multi ? (
                        // チェックマーク
                        <span className="h-[10px] w-[5px] translate-x-[-1px] translate-y-[-1px] rotate-45 border-r-[2.5px] border-b-[2.5px] border-white" />
                      ) : (
                        // ラジオの白丸
                        <span className="h-[7px] w-[7px] rounded-full bg-white" />
                      ))}
                  </span>
                  {/* グループ名（元: .gname） */}
                  <span className="text-text min-w-0 flex-1 overflow-hidden text-[14px] font-bold text-ellipsis whitespace-nowrap">
                    {g.name}
                  </span>
                  {/* ハッシュタグ（元: .gtag。背景は色を薄めた tint） */}
                  <span className="inline-flex h-[24px] max-w-[150px] shrink-0 items-center overflow-hidden rounded-[6px] bg-[color-mix(in_srgb,var(--t)_42%,#fff)] px-[10px] text-[12px] font-bold text-ellipsis whitespace-nowrap text-[var(--f)]">
                    #{g.hashtag}
                  </span>
                </label>
              );
            })
          ) : (
            <div className="text-muted px-[20px] py-[30px] text-center text-[14px]">
              条件に合うグループがありません
            </div>
          )}
        </div>
      </div>

      {/* 「すべて見る／閉じる」（元: .gp-more。G_LIMIT 以下なら非表示） */}
      {shown.length > G_LIMIT && (
        <button
          type="button"
          onClick={() => setFilter((prev) => ({ ...prev, more: !prev.more }))}
          className="border-border text-brand hover:bg-sky flex h-[42px] w-full items-center justify-center gap-[6px] border-t bg-[#FBFDFF] text-[13.5px] font-extrabold"
        >
          {filter.more ? (
            <>
              閉じる
              <ChevronUp className="h-[16px] w-[16px]" />
            </>
          ) : (
            <>
              すべて見る（残り{shown.length - G_LIMIT}件）
              <ChevronDown className="h-[16px] w-[16px]" />
            </>
          )}
        </button>
      )}

      {/* 選んだグループ（元: .gp-sel + sel-chip） */}
      <div className="flex flex-wrap items-start gap-[12px] bg-[#FBFDFF] px-[16px] py-[12px]">
        <span className="text-brand-deep pt-[5px] text-[13px] font-extrabold whitespace-nowrap">
          {multi
            ? `配信するグループ（${selected.length}件）`
            : "選んだグループ"}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap gap-[6px]">
          {selected.length ? (
            selected.map((id) => {
              const g = groups.find((group) => group.id === id);
              if (!g) return null;
              return (
                <span
                  key={id}
                  style={groupStyleVars(g)}
                  className="inline-flex items-center gap-[8px] rounded-full bg-[color-mix(in_srgb,var(--t)_42%,#fff)] py-[5px] pr-[6px] pl-[14px] text-[13.5px] font-semibold text-[var(--f)]"
                >
                  {g.name}
                  <span className="inline-flex h-[20px] items-center rounded-[6px] bg-white/70 px-[8px] text-[11.5px] font-bold text-[var(--f)]">
                    #{g.hashtag}
                  </span>
                  {/* ×（複数選択のときだけ。単一はラジオで入れ替えるため不要） */}
                  {multi && (
                    <button
                      type="button"
                      aria-label="外す"
                      onClick={() => toggleGroup(id, false)}
                      className="border-border text-muted hover:bg-red flex h-[20px] w-[20px] items-center justify-center rounded-full border-none bg-[var(--color-border)] hover:text-white"
                    >
                      <CloseIcon className="h-[12px] w-[12px]" />
                    </button>
                  )}
                </span>
              );
            })
          ) : (
            <span className="text-muted text-[13.5px]">
              まだ選ばれていません。
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default OutboxGroupPicker;
