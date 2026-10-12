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
//
// 状態・期限整形は共通ユーティリティ（lib/taskStatus）に委ね、現在時刻は NOW（デモ用固定）を渡す。

import RequiredChip from "@/components/common/RequiredChip";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import { NOW, type GroupTask } from "@/lib/dummy/groupDetail.data";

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
  tasks: GroupTask[];
  // やること行クリック時に詳細モーダルを開く。
  onOpenTask: (taskId: string) => void;
};

function GroupTaskList({ tasks, onOpenTask }: GroupTaskListProps) {
  // 未提出（期限昇順）→ 提出済み（期限昇順）。
  const byDue = (a: GroupTask, b: GroupTask) =>
    new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  const pending = tasks.filter((t) => !t.submitted).sort(byDue);
  const done = tasks.filter((t) => t.submitted).sort(byDue);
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
      <div className="flex flex-wrap items-center gap-[10px]">
        <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
          <CheckIcon />
          やること
        </div>
        {countLabel && (
          <span className="text-muted text-[13px] font-semibold">
            {countLabel}
          </span>
        )}
      </div>

      {/* 一覧（元HTML .task-list。枠線で囲み、行を区切る） */}
      {rows.length ? (
        <div className="border-border overflow-hidden rounded-[12px] border">
          {rows.map((t) => {
            const status = getTaskListStatus(t.dueAt, t.submitted, NOW);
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
                className={`border-border flex cursor-pointer items-center gap-[16px] border-b px-[20px] py-[14px] last:border-b-0 hover:bg-[#fafcff] ${ROW_ACCENT[status.key]}`}
              >
                <RequiredChip required={t.required} />
                <span
                  className={`min-w-0 flex-1 truncate text-[17px] ${nameClass}`}
                  title={t.name}
                >
                  {t.name}
                </span>
                <span className="w-[108px] shrink-0">
                  <span
                    className={`inline-flex rounded-[12px] px-[10px] py-[4px] text-[13px] font-bold whitespace-nowrap ${STATUS_BADGE[status.key]}`}
                  >
                    {status.label}
                  </span>
                </span>
                <span
                  className={`inline-flex w-[150px] shrink-0 items-center gap-[5px] text-[13.5px] font-bold whitespace-nowrap ${dueClass}`}
                >
                  <ClockIcon />
                  {formatTaskDue(t.dueAt)}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-muted px-[20px] py-[30px] text-center text-[14px]">
          このグループのやることはありません
        </div>
      )}
    </>
  );
}

export default GroupTaskList;
