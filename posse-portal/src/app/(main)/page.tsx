import HomeView from "@/components/home/HomeView";
import { getPendingTasks } from "@/lib/repository/taskRepository";
import {
  getUnreadNotices,
  getUnreadDms,
  getRecommendedNotices,
} from "@/lib/repository/noticeRepository";
import { getGroups } from "@/lib/repository/groupRepository";

export default async function Home() {
  const [tasks, dms, notices, groups, recommendedNotices] = await Promise.all([
    getPendingTasks(),
    getUnreadDms(),
    getUnreadNotices(),
    getGroups(),
    getRecommendedNotices(),
  ]);

  return (
    <HomeView
      tasks={tasks}
      dms={dms}
      notices={notices}
      groups={groups}
      recommendedNotices={recommendedNotices}
    />
  );
}
