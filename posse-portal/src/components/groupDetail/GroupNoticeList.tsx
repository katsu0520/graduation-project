"use client";

// グループ詳細「お知らせ」一覧（元HTML .notice-list / renderNotices()）。
// 行をクリックして開閉するアコーディオン。開くと既読になる。
//
// 各行（元HTML .notice-item）:
//   題名（未読は赤ドット + 薄い青背景）/ やることチップ / 新着コメントバッジ / 受信日時 / 開閉トグル
//   展開時: 送信者行（RoleBadge + 送信者名 + 送信日時）/ 本文 / 添付 / 紐づくやることカード
//
// 件数見出し: 「N 件」＋ 未読があれば「未読 N 件」ピル。
//
// 「お知らせを見る →」（やること詳細モーダル）からの移動に対応するため、各行に id="notice-{id}" を付け、
// 親から openNoticeId（開く対象）と flashNoticeId（一瞬ハイライト）を受け取る。

import { useEffect, useRef } from "react";
import RoleBadge from "@/components/common/RoleBadge";
import AttachmentList from "@/components/common/AttachmentList";
import RequiredChip from "@/components/common/RequiredChip";
import GroupCommentSection from "@/components/groupDetail/GroupCommentSection";
import { getTaskListStatus, formatTaskDue } from "@/lib/taskStatus";
import {
  formatAbsoluteDateTime,
  formatRelativeDateTime,
} from "@/lib/formatDate";
import type { GroupNotice } from "@/types/notice";
import type { Todo } from "@/types/task";

// シェブロン（開閉トグル。元HTML ICON.chevron）。
function ChevronIcon() {
  return (
    <svg
      className="h-[14px] w-[14px]"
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

// ベルアイコン（見出し用。元HTML ICON.bell）。
function BellIcon() {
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
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </svg>
  );
}

// チェックアイコン（やることチップ用。元HTML ICON.check。12px）。
function CheckChipIcon() {
  return (
    <svg
      className="h-[12px] w-[12px]"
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

// 時計アイコン（やることカードの提出期限。14px）。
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

// 状態バッジの配色（やることカード内。元HTML .status-badge.*）。
const STATUS_BADGE: Record<string, string> = {
  overdue: "bg-[#FFF0F2] text-red",
  dueToday: "bg-[#FFF7E5] text-[#B8860B]",
  upcoming: "bg-sky text-brand",
  submitted: "bg-[#EAF8F1] text-green",
};

// お知らせに紐づくやることカード（元HTML .task-info-card）。
function NoticeTaskCard({
  task,
  onOpenTask,
}: {
  task: Todo;
  onOpenTask: (taskId: number) => void;
}) {
  const status = getTaskListStatus(task.dueAt, task.submitted);
  return (
    <div className="bg-mist border-border flex flex-col gap-[10px] rounded-[12px] border px-[20px] py-[16px]">
      <span className="text-muted text-[13px] font-bold">やること</span>
      <div className="flex flex-wrap items-center justify-between gap-[16px]">
        <div className="flex min-w-0 flex-col gap-[8px]">
          <div className="flex items-center gap-[10px]">
            <RequiredChip required={task.isRequired} />
            <span className="text-text text-[15.5px] font-bold">
              {task.title}
            </span>
            <span
              className={`inline-flex rounded-[12px] px-[10px] py-[4px] text-[13px] font-bold whitespace-nowrap ${STATUS_BADGE[status.key]}`}
            >
              {status.label}
            </span>
          </div>
          <div className="text-muted flex items-center gap-[6px] text-[13.5px]">
            <ClockIcon />
            <span>提出期限</span>
            <span>{formatTaskDue(task.dueAt)}</span>
          </div>
        </div>
        {task.formUrl && !task.submitted ? (
          <a
            href={task.formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border text-brand hover:bg-page ml-auto shrink-0 rounded-[8px] border bg-white px-[16px] py-[9px] text-[14px] font-bold whitespace-nowrap"
          >
            提出フォームを開く →
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onOpenTask(task.id)}
            className="border-border text-brand hover:bg-page ml-auto shrink-0 rounded-[8px] border bg-white px-[16px] py-[9px] text-[14px] font-bold whitespace-nowrap"
          >
            やることを開く →
          </button>
        )}
      </div>
    </div>
  );
}

type GroupNoticeListProps = {
  notices: GroupNotice[];
  // やること ID から該当やることを引く（紐づくやることカード表示用）。
  getTask: (taskId: number) => Todo | undefined;
  // 開いているお知らせ ID の集合。
  openIds: Set<number>;
  // 開閉トグル（開いたら既読化は親で行う）。
  onToggle: (noticeId: number) => void;
  // やることカードから詳細を開く。
  onOpenTask: (taskId: number) => void;
  // 「お知らせを見る →」で指定されたお知らせ（スクロール & フラッシュ対象）。
  flashNoticeId?: number | null;
  // コメント欄が開いているお知らせ ID の集合（D5）。
  openCommentIds: Set<number>;
  // コメント欄の開閉トグル（D5。開いたら親が未確認を seen=true にする）。
  onToggleComments: (noticeId: number) => void;
  // いいねトグル（D5）。
  onLikeComment: (commentId: number, isLiked: boolean) => void;
  // コメント投稿（D5）。
  onPostComment: (noticeId: number, body: string) => void;
};

function GroupNoticeList({
  notices,
  getTask,
  openIds,
  onToggle,
  onOpenTask,
  flashNoticeId,
  openCommentIds,
  onToggleComments,
  onLikeComment,
  onPostComment,
}: GroupNoticeListProps) {
  const unreadCount = notices.filter((notice) => !notice.isRead).length;

  // フラッシュ対象の行へスクロールする（元HTML goToNotice の scrollIntoView）。
  // トグルが「開いた状態」になってから中央寄せするため、対象が open になるのを待つ。
  //
  // 他画面からの遷移（?notice=<id>）では、スクロール実行の直後にブラウザ/Next の
  // スクロール位置復元が走ってトップへ戻され、中央寄せが打ち消されることがある。
  // これを防ぐため、1 回だけの scrollIntoView ではなく、複数フレーム（約 500ms 間）に
  // わたって「対象が画面中央から大きくズレていたら中央へ寄せ直す」リトライを行う。
  // 復元が済んで位置が安定したら自動的に何もしなくなる。
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!flashNoticeId) return;
    // 対象のトグルがまだ開いていなければ、open になった後の再実行を待つ。
    if (!openIds.has(flashNoticeId)) return;

    let rafId = 0;
    let canceled = false;
    const start = performance.now();
    // 約 500ms の間、毎フレーム中央に寄せ直す。これより短いと復元に負けることがある。
    const DURATION_MS = 500;
    // 中央からの許容ズレ（px）。これ以内なら既に中央にあるとみなして何もしない。
    const TOLERANCE_PX = 4;

    const tick = () => {
      if (canceled) return;
      const el = containerRef.current?.querySelector(
        `#notice-${flashNoticeId}`,
      ) as HTMLElement | null;
      if (el) {
        const rect = el.getBoundingClientRect();
        const targetCenter = window.innerHeight / 2;
        const elCenter = rect.top + rect.height / 2;
        // 中央から TOLERANCE_PX 以上ズレているときだけ、即時（auto）で中央へ寄せる。
        // smooth はスクロール復元と競合して打ち消されやすいため auto を使う。
        if (Math.abs(elCenter - targetCenter) > TOLERANCE_PX) {
          el.scrollIntoView({ behavior: "auto", block: "center" });
        }
      }
      if (performance.now() - start < DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      }
    };
    // 展開本文の高さが反映された次フレームから開始する。
    rafId = requestAnimationFrame(tick);

    return () => {
      canceled = true;
      cancelAnimationFrame(rafId);
    };
  }, [flashNoticeId, openIds]);

  return (
    <>
      {/* 見出し + 件数 + 未読ピル */}
      <div className="flex flex-wrap items-center gap-[8px] lg:gap-[10px]">
        <div className="text-text flex items-center gap-[7px] text-[15px] font-bold lg:gap-[8px] lg:text-[17px] lg:font-extrabold">
          <BellIcon />
          お知らせ
        </div>
        <span className="text-muted text-[12px] font-semibold lg:text-[13px]">
          {notices.length} 件
        </span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center gap-[6px] rounded-[999px] bg-[#FFF0F2] px-[8px] py-[1px] text-[11px] font-bold text-[#c73646] lg:bg-[#FFF0F1] lg:px-[10px] lg:py-[2px] lg:text-[12px]">
            未読 {unreadCount} 件
          </span>
        )}
      </div>

      {/* 一覧 */}
      <div ref={containerRef} className="flex flex-col gap-[12px]">
        {notices.map((n) => {
          const open = openIds.has(n.id);
          const linkedTasks = n.taskIds
            .map((taskId) => getTask(taskId))
            .filter((task) => task !== undefined);
          const flashing = flashNoticeId === n.id;
          const unread = !n.isRead;
          const unseen = n.unseenCommentCount;
          return (
            <div
              key={n.id}
              id={`notice-${n.id}`}
              className={`overflow-hidden rounded-[14px] border bg-white transition ${
                open
                  ? "border-brand shadow-[0_6px_22px_rgba(191,231,250,0.9)]"
                  : "border-border"
              } ${flashing ? "ring-brand ring-2" : ""}`}
            >
              {/* ヘッダー（クリックで開閉） */}
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onToggle(n.id)}
                className={`relative flex w-full items-center gap-[8px] py-[14px] pr-[14px] pl-[36px] text-left lg:gap-[14px] lg:py-[17px] lg:pr-[20px] lg:pl-[46px] ${
                  open
                    ? "bg-sky border-border border-b"
                    : unread
                      ? "bg-[#F4FAFF] hover:bg-[#EAF5FD]"
                      : "hover:bg-[#fafcff]"
                }`}
              >
                {/* 未読ドット */}
                {unread && (
                  <span className="bg-red absolute top-1/2 left-[16px] h-[8px] w-[8px] -translate-y-1/2 rounded-full shadow-[0_0_0_3px_rgba(240,91,104,0.15)] lg:left-[24px]" />
                )}
                <span
                  className="text-text min-w-0 flex-1 truncate text-[14px] font-bold lg:text-[15px]"
                  title={n.title}
                >
                  {unread && <span className="sr-only">未読：</span>}
                  {n.title}
                </span>
                {/* 新着コメントバッジ（未確認コメント件数。開く/コメント欄を開くと減る） */}
                {unseen > 0 && (
                  <span className="text-red hidden shrink-0 items-center rounded-[999px] bg-[#FFF0F1] px-[9px] py-[2px] text-[11.5px] font-bold sm:inline-flex">
                    新着コメント {unseen}
                  </span>
                )}
                {/* やることチップ */}
                {linkedTasks.length > 0 && (
                  <span className="bg-sky text-brand inline-flex shrink-0 items-center gap-[4px] rounded-[999px] px-[7px] py-[1px] text-[10.5px] font-bold lg:px-[9px] lg:py-[2px] lg:text-[11.5px]">
                    <CheckChipIcon />
                    やること
                  </span>
                )}
                {/* 受信日時 */}
                <span className="text-muted shrink-0 text-[11px] whitespace-nowrap lg:text-[13px]">
                  {formatRelativeDateTime(n.publishedAt)}
                </span>
                {/* 開閉トグル */}
                <span
                  className={`border-border text-brand flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[8px] border bg-white transition lg:h-[26px] lg:w-[26px] ${
                    open ? "bg-sky border-brand" : ""
                  }`}
                >
                  <span
                    className={open ? "rotate-180 transition" : "transition"}
                  >
                    <ChevronIcon />
                  </span>
                </span>
              </button>

              {/* 詳細（展開時） */}
              {open && (
                <div className="flex flex-col gap-[12px] px-[16px] pt-[14px] pb-[16px] lg:gap-[14px] lg:px-[24px] lg:pt-[20px] lg:pb-[24px]">
                  {/* 送信者行 */}
                  <div className="text-muted flex flex-wrap items-center gap-[8px] text-[12px] lg:text-[14px]">
                    {n.senderRoleName && <RoleBadge role={n.senderRoleName} />}
                    <span className="text-text font-bold">{n.authorName}</span>
                    <span className="text-[11px] lg:text-[13px]">
                      {formatAbsoluteDateTime(n.publishedAt)} に送信
                    </span>
                  </div>
                  {/* 本文 */}
                  <div className="text-body-text text-[13px] leading-[1.75] break-words whitespace-pre-line lg:text-[15px] lg:leading-[1.9]">
                    {n.body}
                  </div>
                  {/* 添付 */}
                  <AttachmentList attachments={n.attachments} />
                  {/* 紐づくやることカード */}
                  {linkedTasks.map((task) => (
                    <NoticeTaskCard
                      key={task.id}
                      task={task}
                      onOpenTask={onOpenTask}
                    />
                  ))}
                  {/* コメント欄（D5） */}
                  <GroupCommentSection
                    notice={n}
                    open={openCommentIds.has(n.id)}
                    onToggle={onToggleComments}
                    onLike={onLikeComment}
                    onPost={onPostComment}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default GroupNoticeList;
