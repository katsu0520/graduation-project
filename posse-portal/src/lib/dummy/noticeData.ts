// lib/dummy/noticeData.ts
//
// Supabase の seed（supabase/seeds）をそのまま写したダミーデータ。
// バックエンド接続前の暫定で、接続時は noticeRepository をリポジトリ実装に差し替える。
//
// 現在ログイン中のユーザー: 鈴木 悠真（04_profiles.sql / ...004、6期・POSSE①・夏ハッカソン運営）。
// 表示対象は、鈴木が所属するグループ（09_user_groups.sql: group 1,2,3,4,7,16,17）の
// お知らせ（10_notices.sql）のみ。各フィールドは以下の seed から導出している。
//   groupName   : 08_groups.sql
//   authorName  : 04_profiles.sql（author_id）
//   authorRole  : 05_roles.sql / 06_user_roles.sql（著者の代表ロール）
//   read        : 13_notice_reads.sql（現在ユーザー ...004 の既読のみ true）
//   attachments : 11_notice_attachments.sql（file_name を name に）
//   taskId      : 14_tasks.sql（notice_id → task.id）
//   displayTime : 10_notices.sql の created_at（MM/DD。表示専用）
//
// メンション（誰宛てか）の DB は未整備のため暫定で、基本は現在ユーザー自身を宛先にする。
//   type: "mention" / mentionedUserIds: [現在ユーザー]
//
import type { Notice } from "@/types/notice";

// 現在ログイン中ユーザー（groupData.ts と合わせる）。
const CURRENT_USER_ID = "00000000-0000-0000-0000-000000000004";

export const notices: Notice[] = [
  {
    id: 1,
    groupId: 1,
    groupName: "POSSE全体へのお知らせ",
    title: "POSSEフェス開催のお知らせ",
    body: "今年もPOSSEフェスを開催します！\n各自スケジュールを確認のうえ、期限までに出欠回答をお願いします。\n当日の詳細は追って共有します。",
    authorName: "山本 湊",
    authorRole: "本部",
    publishedAt: "2026-09-10T10:00:00+09:00",
    read: true,
    taskId: 1,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/10",
    attachments: [
      { name: "POSSEフェス2026_表.png", url: "#" },
      { name: "POSSEフェス2026_裏.png", url: "#" },
    ],
  },
  {
    id: 2,
    groupId: 1,
    groupName: "POSSE全体へのお知らせ",
    title: "今月の全体スケジュールについて",
    body: "今月の全体スケジュールを共有します。\n各種イベントの日程を確認しておいてください。",
    authorName: "田中 蓮",
    authorRole: "本部",
    publishedAt: "2026-09-12T09:00:00+09:00",
    read: false,
    taskId: null,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/12",
  },
  {
    id: 3,
    groupId: 2,
    groupName: "熱中タームへのお知らせ",
    title: "熱中ターム 今週のお知らせ",
    body: "熱中ターム今週の連絡です。\n今週の予定と提出物を確認してください。",
    authorName: "鈴木 悠真",
    authorRole: "夏ハッカソン運営2026",
    publishedAt: "2026-09-13T08:30:00+09:00",
    read: false,
    taskId: null,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/13",
  },
  {
    id: 4,
    groupId: 3,
    groupName: "横もく",
    title: "今週の横もくを入力してください",
    body: "今週の横もくの時間です。\n今週の目標と取り組む内容をフォームに入力してください。",
    authorName: "鈴木 悠真",
    authorRole: "夏ハッカソン運営2026",
    publishedAt: "2026-09-14T08:00:00+09:00",
    read: false,
    taskId: 2,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/14",
  },
  {
    id: 5,
    groupId: 7,
    groupName: "MU①2026",
    title: "今週のMU①について",
    body: "MU①の今週の進め方についてお知らせします。\n事前課題を確認のうえ参加してください。",
    authorName: "佐藤 葵",
    authorRole: "",
    publishedAt: "2026-09-13T12:00:00+09:00",
    read: false,
    taskId: 3,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/13",
    attachments: [{ name: "MU①_今週の資料.png", url: "#" }],
  },
  {
    id: 8,
    groupId: 4,
    groupName: "POSSE①",
    title: "POSSE① イベント日程のお知らせ",
    body: "POSSE①向けの今後のイベント日程をお知らせします。\n詳細は各自確認してください。",
    authorName: "佐藤 葵",
    authorRole: "",
    publishedAt: "2026-09-11T15:00:00+09:00",
    read: false,
    taskId: null,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/11",
  },
  {
    id: 16,
    groupId: 17,
    groupName: "夏ハ2026①",
    title: "夏ハッカソン運営MTGについて",
    body: "夏ハッカソン2026の運営MTGを実施します。\n出欠を回答してください。",
    authorName: "鈴木 悠真",
    authorRole: "夏ハッカソン運営2026",
    publishedAt: "2026-09-13T20:00:00+09:00",
    read: true,
    taskId: 7,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/13",
  },
  {
    id: 17,
    groupId: 16,
    groupName: "夏ハ2026全体",
    title: "夏ハッカソン2026 開催概要のお知らせ",
    body: "夏ハッカソン2026の開催概要を共有します。\n詳細は今後順次アップデートします。",
    authorName: "鈴木 悠真",
    authorRole: "夏ハッカソン運営2026",
    publishedAt: "2026-09-14T20:00:00+09:00",
    read: false,
    taskId: null,
    type: "mention",
    mentionedUserIds: [CURRENT_USER_ID],
    displayTime: "09/14",
    attachments: [{ name: "夏ハッカソン2026_バナー.jpg", url: "#" }],
  },
];
