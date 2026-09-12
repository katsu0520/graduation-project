// タスク一覧ページで扱うタスクの型定義。
// HTML版の属性タグ・ステータス・期限超過・必須/任意を表現できるようにする。

// 属性タグ（#個人宛 / #全体向け / #熱中ターム / #所属クラス）
export type TaskTag = "personal" | "all" | "term" | "class";

// 提出ステータス
export type TaskStatus = "not-submitted" | "submitted";

// 提出期限テキストの表示色
// red: 期限が迫っている/超過, gray: 通常, done: 提出済み表記
export type TaskDueVariant = "red" | "gray" | "done";

export type TaskItem = {
    id: string;
    tag: TaskTag;
    tagLabel: string; // 例: "#熱中ターム"
    name: string;
    status: TaskStatus;
    due: string; // 例: "今日 23:59まで" / "10月20日(期限超過)"
    dueVariant: TaskDueVariant;
    overdue: boolean; // 期限超過かどうか
    required: boolean; // 必須タスクかどうか
};

// 重要強調の判定（期限超過・未提出・必須 → 重要）。
// HTML版の is-important と同じロジック。
export function isImportantTask(task: TaskItem): boolean {
    return task.overdue && task.required && task.status === "not-submitted";
}

// タブの種類
export type TaskTabKey = "not-submitted" | "all";
