// グループ詳細ページのルート（/group/[id]）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここではクエリ ?id= を読み取り、本体の GroupDetailView に渡すだけにする。
//
// Next.js 16 では params は Promise で渡るため、サーバーコンポーネントで await してから
// クライアントコンポーネント（GroupDetailView）へ id を渡す。
import GroupDetailView from "@/components/groupDetail/GroupDetailView";
import { getGroupDetail } from "@/lib/repository/groupRepository";
import { getAllTodos } from "@/lib/repository/taskRepository";
import { getGroupNotices } from "@/lib/repository/noticeRepository";

export default async function GroupDetailPage({
  params,
  searchParams,
}: PageProps<"/group/[id]">) {
  const { id } = await params;
  const groupId = Number(id);

  // ?notice=<id> で来たら、そのお知らせを開いた状態で表示する（他画面の「お知らせを見る / グループを見る」導線）。
  const { notice } = await searchParams;
  const noticeParam = Array.isArray(notice) ? notice[0] : notice;
  const initialOpenNoticeId =
    noticeParam != null && Number.isFinite(Number(noticeParam))
      ? Number(noticeParam)
      : null;

  const [group, tasks, notices] = await Promise.all([
    getGroupDetail(groupId),
    getAllTodos(groupId),
    getGroupNotices(groupId),
  ]);
  return (
    <GroupDetailView
      group={group}
      tasks={tasks}
      notices={notices}
      initialOpenNoticeId={initialOpenNoticeId}
    />
  );
}
