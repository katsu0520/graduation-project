import HomeView from "@/components/home/HomeView";
import { getPendingTasks } from "@/lib/repository/taskRepository";
import { getUnreadNotices } from "@/lib/repository/noticeRepository";

export default async function Home() {
  const [tasks, notices] = await Promise.all([
    getPendingTasks(),
    getUnreadNotices(),
  ]);

  return <HomeView tasks={tasks} notices={notices} />;
}
