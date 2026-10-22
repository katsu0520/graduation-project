"use client";

// グループ詳細「やること」一覧（元HTML .task-list / renderTasks()）。
// お知らせに添付されたやることを、未提出（期限昇順）→ 提出済み（期限昇順）の順で並べる。
//
// 各行（元HTML .task-row）:
//   必須/任意チップ ＋ やること名 ＋ 状態バッジ（提出済み/期限超過/本日締め切り/未提出） ＋ 提出期限
//   状態に応じて行の強調（超過=赤 / 本日=黄 / 提出済み=淡色）を付ける。
//   行クリック（Enter 可）で詳細モーダルを開く。
//
// 件数見出し（元HTML task-count）: 未提出があれば「未提出 N 件」、無ければ
//   やることが1件以上なら「すべて提出済みです」、0件なら空。

import RequiredChip from "@/components/common/RequiredChip";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import type { Todo } from "@/types/task";

// 時計アイコン（元HTML ICON.clock。14px）。
function ClockIcon() {
  return (
    <svg
      className="h-[14px] w-[14px] shrink-0 opacity-70"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

// チェックアイコン（セクション見出し用。元HTML ICON.check。20px）。
function CheckIcon() {
  return (
    <svg
      className="text-brand h-[20px] w-[20px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}

// 状態バッジの配色（元HTML .status-badge.*）。
const STATUS_BADGE: Record<string, string> = {
  overdue: "bg-[#FFF0F2] text-red",
  dueToday: "bg-[#FFF7E5] text-[#B8860B]",
  upcoming: "bg-sky text-brand",
  submitted: "bg-[#EAF8F1] text-green",
};

// 行の強調（元HTML .task-row.is-*）。左の色帯 + 淡い背景。
const ROW_ACCENT: Record<string, string> = {
  overdue: "bg-[#FFF7F7] shadow-[inset_3px_0_0_var(--color-red)]",
  dueToday: "bg-[#FFFDF4] shadow-[inset_3px_0_0_var(--color-amber)]",
  upcoming: "",
  submitted: "",
};

type GroupTaskListProps = {
  todos: Todo[];
  // やること行クリック時に詳細モーダルを開く。
  onOpenTask: (taskId: number) => void;
};

function GroupTaskList({ todos, onOpenTask }: GroupTaskListProps) {
  // 未提出（期限昇順）→ 提出済み（期限昇順）。
  const byDue = (a: Todo, b: Todo) =>
    new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  const pending = todos.filter((todo) => !todo.submitted).sort(byDue);
  const done = todos.filter((todo) => todo.submitted).sort(byDue);
  const rows = pending.concat(done);

  // 件数見出し。
  const countLabel = pending.length
    ? `未提出 ${pending.length} 件`
    : rows.length
      ? "すべて提出済みです"
      : "";

  return (
    <>
      {/* 見出し + 件数 */}
      <div className="flex flex-wrap items-center gap-[8px] lg:gap-[10px]">
        <div className="text-text flex items-center gap-[7px] text-[15px] font-bold lg:gap-[8px] lg:text-[17px] lg:font-extrabold">
          <CheckIcon />
          やること
        </div>
        {countLabel && (
          <span className="text-muted text-[12px] font-semibold lg:text-[13px]">
            {countLabel}
          </span>
        )}
      </div>

      {/* 一覧（元HTML .task-list。枠線で囲み、行を区切る） */}
      {rows.length ? (
        <div className="border-border overflow-hidden rounded-[12px] border">
          {rows.map((t) => {
            const status = getTaskListStatus(t.dueAt, t.submitted);
            const nameClass = t.submitted
              ? "text-muted font-medium"
              : status.key === "overdue"
                ? "text-red font-extrabold"
                : status.key === "dueToday"
                  ? "font-extrabold text-[#8a6500]"
                  : "text-text font-extrabold";
            const dueClass =
              status.key === "overdue"
                ? "text-red"
                : status.key === "dueToday"
                  ? "text-[#B8860B]"
                  : "text-muted";
            return (
              <div
                key={t.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenTask(t.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenTask(t.id);
                }}
                className={`border-border flex cursor-pointer items-center gap-[12px] border-b px-[16px] py-[12px] last:border-b-0 hover:bg-[#fafcff] lg:gap-[16px] lg:px-[20px] lg:py-[14px] ${ROW_ACCENT[status.key]}`}
              >
                {/* 必須/任意（SP では省略し、タイトルを優先） */}
                <span className="hidden lg:inline-flex">
                  <RequiredChip required={t.isRequired} />
                </span>
                <span
                  className={`line-clamp-2 min-w-0 flex-1 text-[13px] leading-[1.5] lg:line-clamp-none lg:truncate lg:text-[17px] ${nameClass}`}
                  title={t.title}
                >
                  {t.title}
                </span>
                {/* SP: ステータス + 期限を右に縦積み（元SP .gt-r） / PC: 横並び固定幅列 */}
                <div className="flex shrink-0 flex-col items-end gap-[5px] lg:contents">
                  <span className="lg:w-[108px] lg:shrink-0">
                    <span
                      className={`inline-flex rounded-[9px] px-[8px] py-[1px] text-[10.5px] font-bold whitespace-nowrap lg:rounded-[12px] lg:px-[10px] lg:py-[4px] lg:text-[13px] ${STATUS_BADGE[status.key]}`}
                    >
                      {status.label}
                    </span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-[4px] text-[12px] font-bold whitespace-nowrap lg:w-[150px] lg:shrink-0 lg:gap-[5px] lg:text-[13.5px] ${dueClass}`}
                  >
                    <ClockIcon />
                    {formatTaskDue(t.dueAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-muted px-[16px] py-[24px] text-center text-[13px] lg:px-[20px] lg:py-[30px] lg:text-[14px]">
          このグループのやることはありません
        </div>
      )}
    </>
  );
}

export default GroupTaskList;
