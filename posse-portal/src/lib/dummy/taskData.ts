import type { Task } from "@/types/task";

export const tasks: Task[] = [
  {
    id: 1,
    name: "JOB交流会",
    dueAt: "2026-08-25T12:00:00+09:00",
    submitted: false,
  },
  {
    id: 2,
    name: "夏ハッカソン　参加費振り込み",
    dueAt: "2026-08-23T23:59:00+09:00",
    submitted: false,
  },
  {
    id: 3,
    name: "9/7MUライトニングトーク　スライド作成",
    dueAt: "2026-09-07T23:59:00+09:00",
    submitted: false,
  },
  {
    id: 4,
    name: "夏デラ集金の支払い",
    dueAt: "2026-09-30T23:59:00+09:00",
    submitted: false,
  },
];
