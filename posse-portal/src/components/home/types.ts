// ホーム画面のお知らせ・タスクで共有する型定義。
// HTML版の noticesData / tasksData の構造を Next.js 用に型付けしたもの。

// 汎用の型・マッピングは common に集約。既存 import 互換のため再エクスポートする。
import type { Attachment } from "@/components/common/types";
import type { SenderRole, TagVariant } from "@/components/common/badge";
export type { Attachment };
export type { SenderRole, TagVariant };
export {
    roleBadgeClass,
    roleLabel,
    tagColorClass,
} from "@/components/common/badge";

// お知らせに紐づく添付タスク（お知らせモーダル内に表示する簡易版）
export type NoticeTask = {
    name: string;
    due: string;
    required: boolean;
    formLink: string;
};

// お知らせ
export type Notice = {
    id: string;
    tag: string;
    tagVariant: TagVariant;
    scope: string;
    title: string;
    body: string;
    time: string;
    senderName: string;
    senderRole: SenderRole;
    attachments: Attachment[];
    read: boolean;
    task: NoticeTask | null;
};

// タスク
export type Task = {
    id: string;
    name: string;
    tag: string;
    tagVariant: TagVariant;
    scope: string;
    senderName: string;
    senderRole: SenderRole;
    body: string;
    due: string;
    dueVariant: "red" | "gray";
    required: boolean;
    formLink: string;
    attachments: Attachment[];
    submitted: boolean;
};
