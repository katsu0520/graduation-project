import type { Task } from "./task";
import type { Attachment } from "./attachment";

export type Notice = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  body: string;
  authorName: string;
  authorRole: string;
  publishedAt: string;
  read: boolean;
  taskId: number | null;
  // お知らせ種別。"mention" は自分宛メンション。未指定は通常のお知らせ扱い。
  type?: "notice" | "mention";
  // メンション宛先のユーザーID一覧（誰宛てか）。
  // ※ メンション機能のDBは未整備のため暫定フィールド。将来 notice_mentions 等に対応予定。
  //   基本は現在ユーザー自身を宛先に設定する。
  mentionedUserIds?: string[];
  // 一覧表示用の受信日時テキスト（例: "今日11:02"）。表示専用で日時計算はしない。
  displayTime?: string;
  // 添付ファイル。未指定／空なら添付欄を表示しない（DB: notice_attachments に対応）。
  attachments?: Attachment[];
};

export type NoticeWithTask = Notice & {
  task: Task | null;
};
