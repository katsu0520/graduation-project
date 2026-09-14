import PageContainer from "@/components/common/PageContainer";
import NoticeBanner from "@/components/common/NoticeBanner";
import NoticeList from "@/components/home/NoticeList";
import TaskList from "@/components/home/TaskList";
import { getPendingTasks } from "@/lib/repository/taskRepository";
import { getNotices } from "@/lib/repository/noticeRepository";

export default async function Home() {
  const tasks = await getPendingTasks();
  const notices = await getNotices();

  return (
    <PageContainer>
      <NoticeBanner message="【重要なお知らせ】今日のMUはテスト期間のためお休みです。" />
      <TaskList tasks={tasks} />
      <NoticeList notices={notices} />
    </PageContainer>
  );
}
