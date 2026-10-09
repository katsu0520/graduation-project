import HomeView from "@/components/home/HomeView";
import { getPendingTasks } from "@/lib/repository/taskRepository";
import { getUnreadNotices } from "@/lib/repository/noticeRepository";
import { getGroups } from "@/lib/repository/groupRepository";

export default async function Home() {
  const [tasks, notices, groups] = await Promise.all([
    getPendingTasks(),
    getUnreadNotices(),
    getGroups(),
  ]);

  return <HomeView tasks={tasks} notices={notices} groups={groups} />;
}
