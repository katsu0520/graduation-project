// やること一覧ページのルート（/todo）。
// レイアウト（Sidebar / Header）は app/layout.tsx が全ルート共通で付与するため、
// ここでは本体の TodoListView を描画するだけにする。
import TodoListView from "@/components/todo/TodoListView";

export default function TodoPage() {
  return <TodoListView />;
}
