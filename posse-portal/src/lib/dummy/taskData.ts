// lib/dummy/taskData.ts
import type { Task } from "@/types/task";

export const tasks: Task[] = [
  {
    id: 1,
    noticeId: 1,
    title: "夏ハッカソン　参加費振り込み",
    dueAt: "2026-09-16T23:59+09:00",
    formUrl: null,
    isRequired: true,
    submitted: false,
  },
  {
    id: 2,
    noticeId: 4,
    title: "夏デラ集金の支払い",
    dueAt: "2026-09-20T23:59+09:00",
    formUrl: null,
    isRequired: true,
    submitted: false,
  },
  {
    id: 3,
    noticeId: 5,
    title: "JOB交流会　参加登録",
    dueAt: "2026-09-25T12:00+09:00",
    formUrl: "https://forms.gle/job-example",
    isRequired: true,
    submitted: false,
  },
  {
    id: 4,
    noticeId: 9,
    title: "9/7MUライトニングトーク　スライド作成",
    dueAt: "2026-09-18T23:59+09:00",
    formUrl: null,
    isRequired: false,
    submitted: false,
  },
  {
    id: 5,
    noticeId: 8,
    title: "POSSEフェス 出欠フォーム回答",
    dueAt: "2026-07-19T23:59+09:00",
    formUrl: "https://forms.gle/possefes-example",
    isRequired: true,
    submitted: true,
  },
  {
    id: 6,
    noticeId: 12,
    title: "講演会感想フォーム",
    dueAt: "2026-05-25T23:59+09:00",
    formUrl: "https://forms.gle/mu003-example",
    isRequired: true,
    submitted: false,
  },
];
