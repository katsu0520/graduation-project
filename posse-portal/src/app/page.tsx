import HomeView from "@/components/home/HomeView";
import { getPendingTasks } from "@/lib/repository/taskRepository";
import {
  getUnreadNotices,
  getUnreadDms,
} from "@/lib/repository/noticeRepository";
import { getGroups } from "@/lib/repository/groupRepository";

export default async function Home() {
  const [tasks, dms, notices, groups] = await Promise.all([
    getPendingTasks(),
    getUnreadDms(),
    getUnreadNotices(),
    getGroups(),
  ]);

  return <HomeView tasks={tasks} dms={dms} notices={notices} groups={groups} />;
}
