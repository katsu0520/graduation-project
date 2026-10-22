"use client";

// ホーム画面の全体レイアウト。
// 元HTML（POSSE PORT ホーム）の scroll-area / equal-row / dual-row / col-stack 構成を再現する。
//
// やること／あなたへのお知らせ／未読のお知らせの各行クリックで詳細モーダルを開く。
// お知らせモーダル・やること（todo）モーダルともに中身込みで表示する。
// お知らせは開いただけでは既読にせず、モーダルの「既読」ボタンで既読にして
// モーダルを閉じ、toast を出す（ホーム・お知らせ一覧の未読表示も更新される）。
// やることモーダルの「提出済みにする」は、該当タスクの submitted を true に更新して
// 一覧（件数・リスト）へ反映し、モーダルを閉じて toast を出す（元HTML markTaskSubmitted）。
// 開閉状態・提出状態・toast は useState で管理し、DOM の直接操作は使わない。
//
// 構成:
//   scroll-area
//     ├─ Hero
//     ├─ equal-row ( やること | お知らせ )
//     └─ dual-row
//          ├─ 左カラム col-stack ( 未読のお知らせ / 今週のおすすめ )
//          └─ 右カラム col-stack ( グループ / バナー )

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import HeroSection from "@/components/home/HeroSection";
import HeroSlider from "@/components/home/HeroSlider";
import TodoSection from "@/components/home/TodoSection";
import UnreadNoticeSection from "@/components/home/UnreadNoticeSection";
import GroupSection from "@/components/home/GroupSection";
import GroupScrollSection from "@/components/home/GroupScrollSection";
import RecommendationSection from "@/components/home/RecommendationSection";
import HomeBanner from "@/components/home/HomeBanner";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import TodoDetailModal from "@/components/home/TodoDetailModal";
import DmSection from "@/components/home/DmSection";
import SummaryCards from "@/components/home/SummaryCards";
import Toast from "@/components/common/Toast";
import { getNoticeDetailAction } from "@/app/getNoticeDetailAction";
import { submitTaskAction } from "@/app/submitTaskAction";
import { confirmNoticeReadAction } from "@/app/confirmNoticeReadAction";
import type { Todo } from "@/types/task";
import type {
  DmListItem,
  NoticeDetail,
  NoticeListItem,
  RecommendedNoticeItem,
} from "@/types/notice";
import type { GroupListItem } from "@/types/group";

type HomeViewProps = {
  tasks: Todo[];
  dms: DmListItem[];
  notices: NoticeListItem[];
  groups: GroupListItem[];
  recommendedNotices: RecommendedNoticeItem[];
};

function HomeView({
  tasks,
  dms,
  notices,
  groups,
  recommendedNotices,
}: HomeViewProps) {
  // 取得したお知らせの詳細。取得中・取得失敗時はnull。
  const [noticeDetail, setNoticeDetail] = useState<NoticeDetail | null>(null);
  // 詳細の取得中かどうか。
  const [, startNoticeTransition] = useTransition();
  // 既読の保存中かどうか。
  const [isNoticeConfirming, startNoticeConfirmTransition] = useTransition();
  // 開いているやることのid。nullのときは、モーダルを閉じる。
  const [openTodoId, setOpenTodoId] = useState<number | null>(null);
  // やることの提出処理中かどうか。
  const [isTodoSubmitting, startTodoSubmitTransition] = useTransition();
  // toastメッセージ。nullのときは非表示。
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // お知らせ→グループ / やること→お知らせ のページ遷移に使う。
  const router = useRouter();

  // 開いているやること。 一覧(tasks)からidで探す。
  const openTodo = tasks.find((todo) => todo.id === openTodoId) ?? null;

  // お知らせ行クリック: モーダルを開き、詳細をServer Actionで取得する。
  const handleNoticeClickById = (noticeId: number) => {
    startNoticeTransition(async () => {
      const detail = await getNoticeDetailAction(noticeId);
      if (!detail) {
        setToastMessage("お知らせを表示できませんでした");
      }
      setNoticeDetail(detail);
    });
  };

  // お知らせモーダルを閉じる。
  const handleNoticeClose = () => {
    setNoticeDetail(null);
  };

  // 「既読」: 既読にしてモーダルを閉じ、toast を出す。
  const handleNoticeConfirmed = (noticeId: number) => {
    startNoticeConfirmTransition(async () => {
      const result = await confirmNoticeReadAction(noticeId);
      if (result?.error) {
        setToastMessage(result.error);
        return;
      }
      handleNoticeClose();
      setToastMessage("既読にしました");
    });
  };

  const handleTodoSubmit = (todoId: number) => {
    startTodoSubmitTransition(async () => {
      const result = await submitTaskAction(todoId);
      if (result?.error) {
        setToastMessage(result.error);
        return;
      }
      setOpenTodoId(null);
      setToastMessage("提出済みにしました");
    });
  };

  const handleToastDismiss = useCallback(() => setToastMessage(null), []);

  // お知らせモーダル「グループを見る →」: そのお知らせをグループ詳細のお知らせ欄で開く。
  const handleViewGroup = (groupId: number, noticeId: number) => {
    router.push(`/group/${groupId}?notice=${noticeId}`);
  };
  // やることモーダル「お知らせを見る →」: 紐づくお知らせをグループ詳細のお知らせ欄で開く。
  const handleViewNotice = (noticeId: number, groupId: number) => {
    router.push(`/group/${groupId}?notice=${noticeId}`);
  };

  return (
    // 元: .scroll-area ( flex-col / gap:22px / min-w:0 / overflow-x:hidden )
    // SP（lg 未満）: 外側 padding を小さく、要素間 gap も詰める。
    // PC（lg 以上）: 元の padding:22px 32px 40px / gap:22px を踏襲。
    <div className="flex min-w-0 flex-col gap-[10px] overflow-x-hidden px-[12px] pt-[4px] pb-[24px] lg:gap-[22px] lg:px-[32px] lg:pt-[22px] lg:pb-[40px]">
      {/* Hero
          SP（lg 未満）: ヒーロー＋バナー広告＋おすすめを横スワイプで見られるスライダー。
          PC（lg 以上）: 従来のヒーロー（おすすめ・バナーは下部に別セクションで表示）。 */}
      <div className="lg:hidden">
        <HeroSlider />
      </div>
      <div className="hidden lg:block">
        <HeroSection />
      </div>

      {/* SP 専用の件数サマリ 3 枚（PC では非表示） */}
      <div className="lg:hidden">
        <SummaryCards
          todoCount={tasks.length}
          dmCount={dms.length}
          unreadCount={notices.length}
        />
      </div>

      {/* 元: .equal-row ( grid 1fr 1fr / gap:22px )。SP は 1 カラム縦積み。 */}
      <div className="flex flex-col gap-[10px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[22px]">
        {/* やること */}
        <div id="sec-todo" className="scroll-mt-[60px] lg:scroll-mt-0">
          <TodoSection tasks={tasks} onTaskClick={setOpenTodoId} />
        </div>
        {/* DM */}
        <div id="sec-dm" className="scroll-mt-[60px] lg:scroll-mt-0">
          <DmSection dms={dms} onDmClick={handleNoticeClickById} />
        </div>
      </div>

      {/* 元: .dual-row ( grid 2fr 1fr / gap:22px / align-items:start )。SP は 1 カラム縦積み。 */}
      <div className="flex flex-col gap-[10px] lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start lg:gap-[22px]">
        {/* 左カラム 元: .col-stack ( flex-col / gap:22px / min-w:0 ) */}
        <div className="flex min-w-0 flex-col gap-[10px] lg:gap-[22px]">
          {/* 未読のお知らせ */}
          <div id="sec-unread" className="scroll-mt-[60px] lg:scroll-mt-0">
            <UnreadNoticeSection
              notices={notices}
              onNoticeClick={handleNoticeClickById}
            />
          </div>
          {/* 今週のおすすめ（SP ではヒーロースライダーに内包するため PC のみ表示） */}
          <div className="hidden lg:block">
            <RecommendationSection notices={recommendedNotices} />
          </div>

          {/* グループ（SP は横スクロール版。左カラム末尾に配置して縦積みの流れに乗せる） */}
          <div className="lg:hidden">
            <GroupScrollSection groups={groups} />
          </div>
        </div>

        {/* 右カラム 元: .col-stack（PC のみ: グループ 3 列グリッド + バナー） */}
        <div className="hidden min-w-0 flex-col gap-[10px] lg:flex lg:gap-[22px]">
          {/* グループ */}
          <GroupSection groups={groups} />
          {/* バナー */}
          <HomeBanner imageSrc="/banner.png" />
        </div>
      </div>

      {/* お知らせ詳細モーダル（紐づくタスク込みで中身を表示） */}
      <NoticeDetailModal
        isOpen={noticeDetail !== null}
        notice={noticeDetail}
        onClose={handleNoticeClose}
        onConfirmRead={handleNoticeConfirmed}
        isConfirming={isNoticeConfirming}
        onViewGroup={handleViewGroup}
      />

      {/* やること詳細モーダル（中身込み。提出で submitted を更新して閉じ、toast を出す） */}
      <TodoDetailModal
        todo={openTodo}
        isOpen={openTodo !== null}
        onClose={() => setOpenTodoId(null)}
        onSubmit={handleTodoSubmit}
        isSubmitting={isTodoSubmitting}
        onViewNotice={handleViewNotice}
      />

      {/* 提出完了などの一時通知（元HTML .toast / showToast */}
      <Toast message={toastMessage} onDismiss={handleToastDismiss} />
    </div>
  );
}

export default HomeView;
