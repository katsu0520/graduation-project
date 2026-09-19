function TaskPageHeader() {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold text-[#2b2b2b]">タスク一覧</h1>
      <p className="text-base text-gray-400">
        未提出タスクと過去のタスクをまとめて確認できます。
      </p>
    </div>
  );
}

export default TaskPageHeader;
