// lib/dummy/taskData.ts
//
// Supabase の seed（14_tasks.sql / 15_task_submissions.sql）をそのまま写したダミーデータ。
// バックエンド接続前の暫定で、接続時は taskRepository をリポジトリ実装に差し替える。
//
// 現在ログイン中のユーザー: 鈴木 悠真（...004）。
// 表示対象は、鈴木が所属するグループのお知らせ（noticeData 参照）に紐づくタスクのみ。
//   → 14_tasks.sql のうち notice_id が 1 / 4 / 5 / 16 のもの（task 1, 2, 3, 7）。
// submitted は 15_task_submissions.sql の現在ユーザー提出有無から導出する。
//   → ...004 の提出レコードは無いため、すべて false。
// ※ tasks テーブルに添付の概念は無いため attachments は設定しない。
//
import type { Task } from "@/types/task";

export const tasks: Task[] = [
  {
    id: 1,
    noticeId: 1,
    title: "POSSEフェスの出欠を回答する",
    dueAt: "2026-09-18T23:59:00+09:00",
    formUrl: "https://example.com/forms/posse-fes",
    isRequired: true,
    submitted: false,
  },
  {
    id: 2,
    noticeId: 4,
    title: "今週の横もくを入力する",
    dueAt: "2026-09-17T18:00:00+09:00",
    formUrl: "https://example.com/forms/yokomoku",
    isRequired: false,
    submitted: false,
  },
  {
    id: 3,
    noticeId: 5,
    title: "MU①の事前課題を確認する",
    dueAt: "2026-10-01T12:00:00+09:00",
    formUrl: null,
    isRequired: false,
    submitted: false,
  },
  {
    id: 7,
    noticeId: 16,
    title: "夏ハッカソン運営MTGの出欠を回答する",
    dueAt: "2026-09-05T23:59:00+09:00",
    formUrl: "https://example.com/forms/hackathon-mtg",
    isRequired: true,
    submitted: false,
  },
];
