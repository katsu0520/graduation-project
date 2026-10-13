// タスクの提出期限に関する算出ユーティリティ。
// 「やること」一覧（TodoItem）とタスク詳細モーダル（Issue 4）で共通利用し、
// 同じアラート判定ロジックを重複させないために lib に切り出す。
//
// 判定仕様（元の TodoItem の挙動をそのまま踏襲する）:
//   dueToday : 提出期限が「今日」（ローカル日付の年月日が一致）
//   overdue  : 現在時刻を過ぎている かつ 今日ではない
//   両方該当時は overdue を優先しない設計（本日中かつ時刻超過は dueToday のまま）。
//   flagText : overdue → "超過" / dueToday → "本日" / それ以外 → ""

// 期限アラートの算出結果。
export type TaskDueStatus = {
  // 本日締切か。
  dueToday: boolean;
  // 期限超過（かつ今日ではない）か。
  overdue: boolean;
  // 超過/本日のいずれかに該当するか（赤系強調の判定に使う）。
  isAlert: boolean;
  // ラベル文字列（"超過" / "本日" / ""）。
  flagText: string;
};

// 当日判定（ローカル日付の年月日が一致するか）。
function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// dueAt（ISO 文字列）から期限アラート状態を算出する。
// now は差し替え可能（既定は現在時刻）。テスト容易性のため引数化。
export function getTaskDueStatus(
  dueAt: string,
  now: Date = new Date(),
): TaskDueStatus {
  const due = new Date(dueAt);
  const dueToday = isSameDay(due, now);
  const overdue = due.getTime() < now.getTime() && !dueToday;
  const isAlert = overdue || dueToday;
  const flagText = overdue ? "超過" : dueToday ? "本日" : "";
  return { dueToday, overdue, isAlert, flagText };
}

// 期限表示用の整形: "MM/DD HH:mm"（元HTML の 09/15 12:00 形式）。
export function formatTaskDue(dueAt: string): string {
  const date = new Date(dueAt);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  return `${mm}/${dd} ${hh}:${mi}`;
}

// やること一覧テーブル用の 4 段階ステータス（元HTML renderTable のステータス分岐）。
//   submitted → "submitted"（提出済み / 緑）
//   それ以外で overdue → "overdue"（期限超過 / 赤）
//   それ以外で dueToday → "dueToday"（本日締め切り / 黄）
//   いずれでもない → "upcoming"（未提出 / 青）
export type TaskListStatusKey =
  | "submitted"
  | "overdue"
  | "dueToday"
  | "upcoming";

export type TaskListStatus = {
  key: TaskListStatusKey;
  // バッジの表示ラベル。
  label: string;
};

const TASK_STATUS_LABEL: Record<TaskListStatusKey, string> = {
  submitted: "提出済み",
  overdue: "期限超過",
  dueToday: "本日締め切り",
  upcoming: "未提出",
};

// 提出状態と期限から 4 段階ステータスを求める。
export function getTaskListStatus(
  dueAt: string,
  submitted: boolean,
  now: Date = new Date(),
): TaskListStatus {
  if (submitted) {
    return { key: "submitted", label: TASK_STATUS_LABEL.submitted };
  }
  const { overdue, dueToday } = getTaskDueStatus(dueAt, now);
  if (overdue) return { key: "overdue", label: TASK_STATUS_LABEL.overdue };
  if (dueToday) return { key: "dueToday", label: TASK_STATUS_LABEL.dueToday };
  return { key: "upcoming", label: TASK_STATUS_LABEL.upcoming };
}
