"use client";

// グループ詳細画面の全体レイアウト（元HTML グループ詳細モックの .scroll-area 配下 + renderPage()）。
// 構成（元HTML）: page-hero → グループについて → やること → お知らせ。
//
// 実装の進め方（Issue 対応）:
//   D1: ページ構成と基本情報（本コンポーネント + GroupDetailAbout + groupDetail.data.ts）←済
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

import { useState } from "react";
import PageHero from "@/components/common/PageHero";
import Toast from "@/components/common/Toast";
import GroupDetailAbout from "@/components/groupDetail/GroupDetailAbout";
import GroupMemberModal from "@/components/groupDetail/GroupMemberModal";
import GroupTaskList from "@/components/groupDetail/GroupTaskList";
import GroupTaskModal from "@/components/groupDetail/GroupTaskModal";
import GroupNoticeList from "@/components/groupDetail/GroupNoticeList";
import {
  getGroupDetail,
  CURRENT_USER,
  nextCommentId,
  type GroupTask,
  type GroupNotice,
  type GroupComment,
} from "@/lib/dummy/groupDetail.data";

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
    "border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]";
  const bg = overHero
    ? "bg-white/90 backdrop-blur-[8px]"
    : "bg-card";
  return <section className={`${base} ${bg}`}>{children}</section>;
}

type GroupDetailPageProps = {
  // クエリ ?id= で渡されるグループ ID（元HTML groupId）。
  groupId?: string;
};

function GroupDetailPage({ groupId }: GroupDetailPageProps) {
  const group = getGroupDetail(groupId);

  // メンバー一覧モーダルの開閉（元HTML openMemberModal / closeMemberModal）。
  const [memberOpen, setMemberOpen] = useState(false);

  // やること一覧の提出状態をローカルで保持する（「提出済みにする」で更新。元HTML tasks[].submitted）。
  // group が無い（not-found）場合でもフック順序を保つため、空配列で初期化する。
  const [tasks, setTasks] = useState<GroupTask[]>(group?.tasks ?? []);
  // 開いているやること詳細の ID（null で閉じている）。
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  // toast メッセージ（null で非表示）。
  const [toast, setToast] = useState<string | null>(null);

  // お知らせ一覧の既読状態をローカルで保持する（開くと既読。元HTML notices[].read）。
  const [notices, setNotices] = useState<GroupNotice[]>(group?.notices ?? []);
  // 開いているお知らせ ID の集合（元HTML open クラス）。
  const [openNoticeIds, setOpenNoticeIds] = useState<Set<string>>(new Set());
  // 「お知らせを見る →」で指定され、スクロール/ハイライトする対象（元HTML flash）。
  const [flashNoticeId, setFlashNoticeId] = useState<string | null>(null);

  const openTask = tasks.find((t) => t.id === openTaskId) ?? null;

  // やることを開く。
  const handleOpenTask = (taskId: string) => setOpenTaskId(taskId);
  // やることを閉じる。
  const handleCloseTask = () => setOpenTaskId(null);
  // 「提出済みにする」: 対象を submitted=true に更新し、モーダルを閉じて toast を出す。
  const handleSubmitTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, submitted: true } : t)),
    );
    setOpenTaskId(null);
    setToast("提出済みにしました");
  };

  // やること ID から該当やることを引く（お知らせの紐づくやることカード用）。
  const getTask = (taskId: string) => tasks.find((t) => t.id === taskId);

  // お知らせの開閉。開いたら既読にする（元HTML toggleNotice）。
  const handleToggleNotice = (noticeId: string) => {
    setOpenNoticeIds((prev) => {
      const next = new Set(prev);
      if (next.has(noticeId)) {
        next.delete(noticeId);
      } else {
        next.add(noticeId);
        setNotices((list) =>
          list.map((n) => (n.id === noticeId ? { ...n, read: true } : n)),
        );
      }
      return next;
    });
  };

  // やること詳細の「お知らせを見る →」: 紐づくお知らせを開き、スクロール&ハイライト（元HTML goToNotice）。
  const handleGoToNotice = (noticeId: string) => {
    setOpenTaskId(null);
    setOpenNoticeIds((prev) => new Set(prev).add(noticeId));
    setNotices((list) =>
      list.map((n) => (n.id === noticeId ? { ...n, read: true } : n)),
    );
    // いったん解除してから設定し、同じ対象でも再度フラッシュ/スクロールされるようにする。
    setFlashNoticeId(null);
    requestAnimationFrame(() => setFlashNoticeId(noticeId));
  };

  // ----- コメント（D5） -----
  // コメント欄が開いているお知らせ ID の集合。
  const [openCommentIds, setOpenCommentIds] = useState<Set<string>>(new Set());

  // 対象お知らせのコメント配列を更新する共通ヘルパ（immutable）。
  const updateComments = (
    noticeId: string,
    fn: (comments: GroupComment[]) => GroupComment[],
  ) => {
    setNotices((list) =>
      list.map((n) =>
        n.id === noticeId ? { ...n, comments: fn(n.comments) } : n,
      ),
    );
  };

  // コメント欄の開閉。開いたら、そのお知らせの未確認コメントを seen=true にする（元HTML toggleComments）。
  const handleToggleComments = (noticeId: string) => {
    setOpenCommentIds((prev) => {
      const next = new Set(prev);
      if (next.has(noticeId)) {
        next.delete(noticeId);
      } else {
        next.add(noticeId);
        updateComments(noticeId, (comments) =>
          comments.map((c) => ({
            ...c,
            seen: true,
            replies: c.replies.map((r) => ({ ...r, seen: true })),
          })),
        );
      }
      return next;
    });
  };

  // いいねのトグル（親・返信どちらも対象。元HTML toggleLike）。
  const handleLikeComment = (noticeId: string, commentId: string) => {
    const toggle = (c: GroupComment): GroupComment =>
      c.id === commentId
        ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }
        : c;
    updateComments(noticeId, (comments) =>
      comments.map((c) => ({
        ...toggle(c),
        replies: c.replies.map(toggle),
      })),
    );
  };

  // 返信の投稿（親コメントの replies に追加。元HTML postReply）。
  const handleReplyComment = (
    noticeId: string,
    parentId: string,
    text: string,
  ) => {
    updateComments(noticeId, (comments) =>
      comments.map((c) =>
        c.id === parentId
          ? {
              ...c,
              replies: [
                ...c.replies,
                {
                  id: nextCommentId(),
                  name: CURRENT_USER.name,
                  role: CURRENT_USER.role,
                  text,
                  likes: 0,
                  liked: false,
                  replies: [],
                  seen: true,
                },
              ],
            }
          : c,
      ),
    );
  };

  // コメントの投稿（末尾に追加。元HTML postComment）。
  const handlePostComment = (noticeId: string, text: string) => {
    updateComments(noticeId, (comments) => [
      ...comments,
      {
        id: nextCommentId(),
        name: CURRENT_USER.name,
        role: CURRENT_USER.role,
        text,
        likes: 0,
        liked: false,
        replies: [],
        seen: true,
      },
    ]);
  };

  // 不明な id（データ未用意）のとき: ヒーローは汎用タイトル、本文に not-found を出す。
  if (!group) {
    return (
      <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
        <PageHero title="グループ詳細" description="" />
        <CardSection overHero>
          <div className="text-muted py-[36px] text-center leading-[1.9]">
            <strong className="text-text mb-[4px] block text-[16px]">
              このグループの詳細はまだ用意されていません
            </strong>
            グループ一覧から、ほかのグループをお選びください。
            <br />
            <a href="/group" className="text-brand font-bold underline">
              グループ一覧へ戻る
            </a>
          </div>
        </CardSection>
      </div>
    );
  }

  return (
    // 元: .scroll-area（flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden）
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ヒーロー: グループ名 + サブタイトル。背景はグループ画像（無ければグラデ） */}
      <PageHero
        title={group.name}
        description={group.subtitle}
        imageSrc={group.img}
      />

      {/* グループについて（ヒーローに重なる半透明カード） */}
      <CardSection overHero>
        <GroupDetailAbout
          group={group}
          onOpenMembers={() => setMemberOpen(true)}
        />
      </CardSection>

      {/* やること（D3）: 一覧と詳細モーダル */}
      <CardSection>
        <GroupTaskList tasks={tasks} onOpenTask={handleOpenTask} />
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
          onReplyComment={handleReplyComment}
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
        task={openTask}
        groupTag={group.tag}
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

export default GroupDetailPage;
