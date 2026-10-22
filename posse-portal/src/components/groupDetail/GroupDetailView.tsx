"use client";

// グループ詳細画面の全体レイアウト（元HTML グループ詳細モックの .scroll-area 配下 + renderPage()）。
// 構成（元HTML）: page-hero → グループについて → やること → お知らせ。
//
// 実装の進め方（Issue 対応）:
//   D1: ページ構成と基本情報（本コンポーネント + GroupDetailAbout）←済
//   D2: メンバー一覧（ボタンからモーダル。GroupMemberModal）←済
//   D3: やること一覧と詳細（GroupTaskList + GroupTaskModal）←済
//   D4: お知らせ一覧と詳細（GroupNoticeList）←済
//   D5: コメント機能（GroupCommentSection）←いまここ
//
// D5 時点の責務:
//   - ヒーロー / グループについて（+ メンバー一覧モーダル）
//   - やること一覧と詳細モーダル
//   - お知らせ一覧（開閉・既読/未読・本文/送信者/添付/紐づくやること）＋「お知らせを見る →」移動
//   - コメント欄（開閉・投稿・返信・いいね・新着バッジ）
//   - 不明な id のときの not-found 表示
//
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与する。

import { useState, useTransition, useEffect, useRef } from "react";
import Link from "next/link";
import PageHero from "@/components/common/PageHero";
import Toast from "@/components/common/Toast";
import GroupDetailAbout from "@/components/groupDetail/GroupDetailAbout";
import GroupMemberModal from "@/components/groupDetail/GroupMemberModal";
import GroupTaskList from "@/components/groupDetail/GroupTaskList";
import GroupTaskModal from "@/components/groupDetail/GroupTaskModal";
import GroupNoticeList from "@/components/groupDetail/GroupNoticeList";
import type { Todo } from "@/types/task";
import type { GroupDetail } from "@/types/group";
import { submitTaskAction } from "@/app/submitTaskAction";
import { markNoticeAsReadAction } from "@/app/markNoticeAsReadAction";
import { postNoticeCommentAction } from "@/app/postNoticeCommentAction";
import { toggleNoticeCommentLikeAction } from "@/app/toggleNoticeCommentLikeAction";
import { markNoticeCommentAsSeenAction } from "@/app/markNoticeCommentAsSeenAction";
import { GroupNotice } from "@/types/notice";

// 白いカード枠（元HTML .card-section）。説明・やること・お知らせ各セクションの共通外枠。
// over-hero=true のときはヒーローに重なる半透明白 + ぼかし（元 .card-section.over-hero）。
function CardSection({
  children,
  overHero = false,
}: {
  children: React.ReactNode;
  overHero?: boolean;
}) {
  const base =
    "border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border px-[18px] py-[8px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] lg:p-[22px]";
  const bg = overHero ? "bg-white lg:bg-white/90 lg:backdrop-blur-[8px]" : "bg-card";
  return <section className={`${base} ${bg}`}>{children}</section>;
}

type GroupDetailViewProps = {
  group: GroupDetail | null;
  tasks: Todo[];
  notices: GroupNotice[];
  // ?notice=<id> で指定された、初期表示で開くお知らせ ID（無ければ null）。
  initialOpenNoticeId?: number | null;
};

function GroupDetailView({
  group,
  tasks,
  notices,
  initialOpenNoticeId = null,
}: GroupDetailViewProps) {
  // メンバー一覧モーダルの開閉（元HTML openMemberModal / closeMemberModal）。
  const [memberOpen, setMemberOpen] = useState(false);
  // 開いているやること詳細の ID（null で閉じている）。
  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  // 開いているお知らせのID。
  const [openNoticeIds, setOpenNoticeIds] = useState<Set<number>>(new Set());
  // 「お知らせを見る →」で指定され、スクロール/ハイライトする対象
  const [flashNoticeId, setFlashNoticeId] = useState<number | null>(null);
  // toast メッセージ（null で非表示）。
  const [toast, setToast] = useState<string | null>(null);
  const [, startSubmitTransition] = useTransition();
  const [, startReadTransition] = useTransition();

  const openTask = tasks.find((task) => task.id === openTaskId) ?? null;

  // やることを開く。
  const handleOpenTask = (taskId: number) => setOpenTaskId(taskId);
  // やることを閉じる。
  const handleCloseTask = () => setOpenTaskId(null);
  // 「提出済みにする」: DBに保存し、成功したら閉じて toastを出す
  const handleSubmitTask = (taskId: number) => {
    startSubmitTransition(async () => {
      const result = await submitTaskAction(taskId);
      if (result?.error) {
        setToast(result.error);
        return;
      }
      setOpenTaskId(null);
      setToast("提出済みにしました");
    });
  };

  // やること ID から該当やることを引く（お知らせの紐づくやることカード用）。
  const getTask = (taskId: number) => tasks.find((task) => task.id === taskId);

  // 未読のお知らせを既読としてDBに保存する。
  const markAsRead = (noticeId: number) => {
    const notice = notices.find((notice) => notice.id === noticeId);
    if (!notice || notice.isRead) return;
    startReadTransition(async () => {
      const result = await markNoticeAsReadAction(noticeId);
      if (result?.error) setToast(result.error);
    });
  };

  // お知らせの開閉。開いたら既読にする（元HTML toggleNotice）。
  const handleToggleNotice = (noticeId: number) => {
    const isOpening = !openNoticeIds.has(noticeId);
    setOpenNoticeIds((prev) => {
      const next = new Set(prev);
      if (isOpening) {
        next.add(noticeId);
      } else {
        next.delete(noticeId);
      }
      return next;
    });
    if (isOpening) markAsRead(noticeId);
  };

  // やること詳細の「お知らせを見る →」や、他画面からの遷移で、紐づくお知らせを開き
  // スクロール&ハイライトする（元HTML goToNotice）。
  const handleGoToNotice = (noticeId: number) => {
    setOpenTaskId(null);
    setOpenNoticeIds((prev) => new Set(prev).add(noticeId));
    markAsRead(noticeId);
    // すでに同じ対象をフラッシュ中のときは、いったん解除してから設定し、
    // 再度フラッシュ/スクロールされるようにする（同一対象の再トリガー対応）。
    // 別対象（null 含む）からの変化なら、そのまま設定すれば useEffect が発火する。
    setFlashNoticeId((prev) => {
      if (prev === noticeId) {
        // 同一対象: 次フレームで再設定して再スクロールさせる。
        requestAnimationFrame(() => setFlashNoticeId(noticeId));
        return null;
      }
      return noticeId;
    });
  };

  // 他画面のモーダル「お知らせを見る / グループを見る」から ?notice=<id> で来たとき、
  // そのお知らせを開いて画面中央までスクロールする（GroupNoticeList 側で block:"center"）。
  // 1 度成功するまでリトライできるよう、notices が揃ってから開く。
  const openedNoticeParamRef = useRef(false);
  useEffect(() => {
    if (openedNoticeParamRef.current) return;
    if (initialOpenNoticeId == null) return;
    // notices がまだ揃っていない（存在しない）間は開かず、次の描画で再試行する。
    if (!notices.some((n) => n.id === initialOpenNoticeId)) return;
    openedNoticeParamRef.current = true;
    // ナビゲーション直後のスクロール復元や初期レイアウト確定の後に開く。
    const raf = requestAnimationFrame(() =>
      handleGoToNotice(initialOpenNoticeId),
    );
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notices, initialOpenNoticeId]);

  // コメント欄が開いているお知らせ ID の集合。
  const [openCommentIds, setOpenCommentIds] = useState<Set<number>>(new Set());
  const [, startCommentTransition] = useTransition();

  // 対象お知らせのコメント配列を更新する共通ヘルパ（immutable）。
  const handleToggleComments = (noticeId: number) => {
    const isOpening = !openCommentIds.has(noticeId);
    setOpenCommentIds((prev) => {
      const next = new Set(prev);
      if (isOpening) {
        next.add(noticeId);
      } else {
        next.delete(noticeId);
      }
      return next;
    });
    if (isOpening) {
      startCommentTransition(async () => {
        const result = await markNoticeCommentAsSeenAction(noticeId);
        if (result?.error) setToast(result.error);
      });
    }
  };

  // いいねのトグル（親・返信どちらも対象。元HTML toggleLike）。
  const handleLikeComment = (commentId: number, isLikeId: boolean) => {
    startCommentTransition(async () => {
      const result = await toggleNoticeCommentLikeAction(commentId, isLikeId);
      if (result?.error) setToast(result.error);
    });
  };

  const handlePostComment = (noticeId: number, body: string) => {
    startCommentTransition(async () => {
      const result = await postNoticeCommentAction(noticeId, body);
      if (result?.error) setToast(result.error);
    });
  };

  // 不明な id（データ未用意）のとき: ヒーローは汎用タイトル、本文に not-found を出す。
  if (!group) {
    return (
      <div className="mx-auto flex min-w-0 max-w-[560px] flex-col gap-[10px] overflow-x-hidden px-[12px] pt-[10px] pb-0 lg:mx-0 lg:max-w-none lg:gap-[22px] lg:px-[32px] lg:pt-[22px] lg:pb-[40px]">
        {/* SP: 戻るリンク + グラデヒーロー / PC: PageHero */}
        <Link
          href="/group"
          className="text-brand inline-flex items-center gap-[2px] self-start pt-[6px] pr-[4px] text-[12px] font-bold lg:hidden"
        >
          <svg
            className="h-[16px] w-[16px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          グループ一覧
        </Link>
        <section
          className="relative overflow-hidden rounded-[16px] px-[16px] py-[14px] text-white lg:hidden"
          style={{
            background:
              "linear-gradient(120deg,#58B8E8 0%,#8DDBEA 40%,#B9C8F2 75%,#F4B7A5 100%)",
          }}
        >
          <h1 className="relative z-[1] text-[20px] font-extrabold [text-shadow:0_1px_10px_rgba(23,59,99,0.22)]">
            グループ詳細
          </h1>
        </section>
        <div className="hidden lg:block">
          <PageHero title="グループ詳細" description="" />
        </div>
        <CardSection overHero>
          <div className="text-muted py-[36px] text-center leading-[1.9]">
            <strong className="text-text mb-[4px] block text-[16px]">
              このグループの詳細はまだ用意されていません
            </strong>
            グループ一覧から、ほかのグループをお選びください。
            <br />
            <Link href="/group" className="text-brand font-bold underline">
              グループ一覧へ戻る
            </Link>
          </div>
        </CardSection>
      </div>
    );
  }

  return (
    // 元PC: .scroll-area（flex-col / gap:22px / padding:22px 32px 40px）
    // SP  : 元SP .page（flex-col / gap:10px / padding:10px 12px / max-w:560px / 中央）
    <div className="mx-auto flex min-w-0 max-w-[560px] flex-col gap-[10px] overflow-x-hidden px-[12px] pt-[10px] pb-0 lg:mx-0 lg:max-w-none lg:gap-[22px] lg:px-[32px] lg:pt-[22px] lg:pb-[40px]">
      {/* ===== SP（lg 未満）: 戻るリンク + グラデヒーロー（元SP .backlink / .ghero） ===== */}
      <Link
        href="/group"
        className="text-brand inline-flex items-center gap-[2px] self-start pt-[6px] pr-[4px] text-[12px] font-bold lg:hidden"
      >
        <svg
          className="h-[16px] w-[16px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        グループ一覧
      </Link>
      <section
        className="relative flex min-h-[96px] flex-col justify-end overflow-hidden rounded-[16px] px-[16px] py-[14px] text-white lg:hidden"
        style={{
          background: "linear-gradient(120deg,#58B8E8 0%,#8DC9F0 100%)",
        }}
      >
        {group.imagePath && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={group.imagePath}
            alt=""
            className="absolute inset-0 z-0 h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).remove();
            }}
          />
        )}
        {/* 下方向の暗がり（元SP .ghero::before） */}
        <span
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{
            background:
              "linear-gradient(to top,rgba(12,32,60,.55),rgba(12,32,60,.05) 70%)",
          }}
        />
        <h1 className="relative z-[1] text-[20px] font-extrabold [text-shadow:0_1px_10px_rgba(23,59,99,0.22)]">
          {group.name}
        </h1>
        <p className="relative z-[1] text-[12px] opacity-95">
          {group.typeLabel}
        </p>
      </section>

      {/* ===== PC（lg 以上）: ヒーロー（マスク背景つき PageHero） ===== */}
      <div className="hidden lg:block">
        <PageHero
          title={group.name}
          description={group.typeLabel}
          imageSrc={group.imagePath ?? undefined}
        />
      </div>

      {/* グループについて（ヒーローに重なる半透明カード） */}
      <CardSection overHero>
        <GroupDetailAbout
          group={group}
          onOpenMembers={() => setMemberOpen(true)}
        />
      </CardSection>

      {/* やること（D3）: 一覧と詳細モーダル */}
      <CardSection>
        <GroupTaskList todos={tasks} onOpenTask={handleOpenTask} />
      </CardSection>

      {/* お知らせ（D4）: 開閉アコーディオン一覧 */}
      <CardSection>
        <GroupNoticeList
          notices={notices}
          getTask={getTask}
          openIds={openNoticeIds}
          onToggle={handleToggleNotice}
          onOpenTask={handleOpenTask}
          flashNoticeId={flashNoticeId}
          openCommentIds={openCommentIds}
          onToggleComments={handleToggleComments}
          onLikeComment={handleLikeComment}
          onPostComment={handlePostComment}
        />
      </CardSection>

      {/* メンバー一覧モーダル（D2。ボタンから開閉） */}
      <GroupMemberModal
        group={group}
        isOpen={memberOpen}
        onClose={() => setMemberOpen(false)}
      />

      {/* やること詳細モーダル（D3）。「お知らせを見る →」で D4 のお知らせへ移動 */}
      <GroupTaskModal
        todo={openTask}
        groupHashtag={group.hashtag}
        isOpen={openTaskId !== null}
        onClose={handleCloseTask}
        onSubmit={handleSubmitTask}
        onGoToNotice={handleGoToNotice}
      />

      {/* 画面下の通知バー（「提出済みにしました」など） */}
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default GroupDetailView;
