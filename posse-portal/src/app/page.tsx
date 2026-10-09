import HomeView from "@/components/home/HomeView";
import { getPendingTasks } from "@/lib/repository/taskRepository";

export default async function Home() {
  const tasks = await getPendingTasks();

  return <HomeView tasks={tasks} />;
}
