// ホーム画面「やること」セクション。
// 元HTML .card（ヘッダー: アイコン + タイトル + すべて見る / 本文: 左に件数・右にタスク一覧）を再現。
//
// 表示ルール:
//   - 親から未提出タスクを受け取る
//   - 件数は未提出タスク全体の件数
//   - 一覧は先頭4件まで
//   - 0件時は「未提出のタスクはありません」
//
// データは親から tasks を受け取り、後で API 差し替えしやすくする（表示専用）。

import Link from "next/link";
import TodoItem from "@/components/home/TodoItem";
import type { Todo } from "@/types/task";

type TodoSectionProps = {
  tasks: Todo[];
  // タスククリック時の処理（後続 Issue の詳細モーダル接続用）。
  onTaskClick?: (taskId: number) => void;
};

// 一覧に表示する最大件数（元HTML準拠）。
const MAX_VISIBLE = 4;

// 「すべて見る」リンク先（やること一覧ページ）。
const TASK_LIST_HREF = "/todo";

function TodoSection({ tasks, onTaskClick }: TodoSectionProps) {
  const listTasks = tasks.slice(0, MAX_VISIBLE);

  return (
    <section className="border-border shadow-sky flex min-w-0 flex-col gap-[10px] overflow-hidden rounded-[16px] border bg-white p-[14px] lg:gap-[16px] lg:p-[22px]">
      {/* ヘッダー: 左にアイコン+タイトル、右に「すべて見る →」 */}
      <div className="flex items-center justify-between">
        <div className="text-text flex items-center gap-[8px]">
          <h2 className="text-[15px] font-bold lg:text-[16px]">やること</h2>
        </div>
        <Link
          href={TASK_LIST_HREF}
          className="text-brand hover:text-brand-dark text-[13px] font-semibold whitespace-nowrap"
        >
          すべて見る →
        </Link>
      </div>

      {/* 本文: 左に件数ブロック（SP は上部サマリに集約するため非表示）、右にタスク一覧 */}
      <div className="flex gap-[16px]">
        {/* 左: 未提出件数（元: width:108px / border-right / padding-right:14px）。SP は非表示。 */}
        <div className="border-border hidden w-[108px] shrink-0 flex-col justify-start border-r pr-[14px] lg:flex">
          <span className="text-text text-[28px] leading-none font-extrabold">
            {tasks.length}件
          </span>
          <span className="text-muted mt-[6px] text-[12px]">未提出タスク</span>
        </div>

        {/* 右: タスク一覧 or 空状態 */}
        <div className="min-w-0 flex-1">
          {listTasks.length === 0 ? (
            <p className="text-muted flex h-full items-center text-[13px]">
              未提出のタスクはありません
            </p>
          ) : (
            <ul className="flex flex-col">
              {listTasks.map((task) => (
                <li key={task.id}>
                  <TodoItem task={task} onClick={onTaskClick} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default TodoSection;
