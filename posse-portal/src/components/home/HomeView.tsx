"use client";

// ホーム画面の全体レイアウト。
// 元HTML（POSSE PORT ホーム）の scroll-area / equal-row / dual-row / col-stack 構成を再現する。
//
// やること／あなたへのお知らせ／未読のお知らせの各行クリックで詳細モーダルを開く。
// お知らせモーダル・やること（todo）モーダルともに中身込みで表示する。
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
import HeroSection from "@/components/home/HeroSection";
import TodoSection from "@/components/home/TodoSection";
import UnreadNoticeSection from "@/components/home/UnreadNoticeSection";
import GroupSection from "@/components/home/GroupSection";
import RecommendationSection from "@/components/home/RecommendationSection";
import HomeBanner from "@/components/home/HomeBanner";
import NoticeDetailModal from "@/components/home/NoticeDetailModal";
import TodoDetailModal from "@/components/home/TodoDetailModal";
import NoticeSection from "@/components/home/NoticeSection";
import Toast from "@/components/common/Toast";
import { getNoticeDetailAction } from "@/app/getNoticeDetailAction";
import { submitTaskAction } from "@/app/submitTaskAction";
import type { Todo } from "@/types/task";
import type { NoticeDetail, NoticeListItem } from "@/types/notice";
import type { GroupListItem } from "@/types/group";

type HomeViewProps = {
  tasks: Todo[];
  notices: NoticeListItem[];
  groups: GroupListItem[];
};

function HomeView({ tasks, notices, groups }: HomeViewProps) {
  // 開いているお知らせのid。nullのときは、モーダルを閉じる。
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(null);
  // 取得したお知らせの詳細。取得中・取得失敗時はnull。
  const [noticeDetail, setNoticeDetail] = useState<NoticeDetail | null>(null);
  // 詳細の取得中かどうか。
  const [isNoticeLoading, startNoticeTransition] = useTransition();
  // 開いているやることのid。nullのときは、モーダルを閉じる。
  const [openTodoId, setOpenTodoId] = useState<number | null>(null);
  // やることの提出処理中かどうか。
  const [isTodoSubmitting, startTodoSubmitTransition] = useTransition();
  // toastメッセージ。nullのときは非表示。
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 開いているやること。 一覧(tasks)からidで探す。
  const openTodo = tasks.find((todo) => todo.id === openTodoId) ?? null;

  // お知らせ行クリック: モーダルを開き、詳細をServer Actionで取得する。
  const handleNoticeClickById = (noticeId: number) => {
    setOpenNoticeId(noticeId);
    // 前に開いたお知らせの内容が一瞬見えないように消しておく。
    setNoticeDetail(null);
    startNoticeTransition(async () => {
      const detail = await getNoticeDetailAction(noticeId);
      setNoticeDetail(detail);
    });
  };

  // お知らせモーダルを閉じる。
  const handleNoticeClose = () => {
    setOpenNoticeId(null);
    setNoticeDetail(null);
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

  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* Hero */}
      <HeroSection />

      {/* 元: .equal-row ( grid 1fr 1fr / gap:22px ) */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[22px]">
        {/* やること */}
        <TodoSection tasks={tasks} onTaskClick={setOpenTodoId} />
        {/* お知らせ */}
        {/* TODO:DM機能の実装後、上段はDM（あなたへのお知らせ）に差し替え、このセクションは下段「未読のお知らせ」へ移動 */}
        <NoticeSection
          notices={notices}
          onNoticeClick={handleNoticeClickById}
        />
      </div>

      {/* 元: .dual-row ( grid 2fr 1fr / gap:22px / align-items:start ) */}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-[22px]">
        {/* 左カラム 元: .col-stack ( flex-col / gap:22px / min-w:0 ) */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* 未読のお知らせ */}
          <UnreadNoticeSection
            notices={notices}
            onNoticeClick={handleNoticeClickById}
          />
          {/* 今週のおすすめ */}
          {/* TODO: 選定ロジック・画像の仕様確定後に修正*/}
          <RecommendationSection />
        </div>

        {/* 右カラム 元: .col-stack */}
        <div className="flex min-w-0 flex-col gap-[22px]">
          {/* グループ */}
          <GroupSection groups={groups} />
          {/* バナー */}
          {/* TODO: 画像・遷移先の仕様確定後に修正*/}
          <HomeBanner />
        </div>
      </div>

      {/* お知らせ詳細モーダル（紐づくタスク込みで中身を表示） */}
      <NoticeDetailModal
        isOpen={openNoticeId !== null}
        notice={noticeDetail}
        isLoading={isNoticeLoading}
        onClose={handleNoticeClose}
      />

      {/* やること詳細モーダル（中身込み。提出で submitted を更新して閉じ、toast を出す） */}
      <TodoDetailModal
        todo={openTodo}
        isOpen={openTodo !== null}
        onClose={() => setOpenTodoId(null)}
        onSubmit={handleTodoSubmit}
        isSubmitting={isTodoSubmitting}
      />

      {/* 提出完了などの一時通知（元HTML .toast / showToast */}
      <Toast message={toastMessage} onDismiss={handleToastDismiss} />
    </div>
  );
}

export default HomeView;
