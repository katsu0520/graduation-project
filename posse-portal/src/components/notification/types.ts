// お知らせ一覧ページで扱うお知らせの型定義。
// HTML版のテーブル行（掲示日 / タグ / タイトル / 発信元 / スター / チェック）を表現する。
import type { TagVariant } from "@/components/common/badge";

// お知らせ1件
export type NotificationItem = {
    id: string;
    date: string; // 掲示日（例: "2026/08/25"）
    tag: string; // タグ表示ラベル（例: "#全体"）
    tagVariant: TagVariant; // タグ色バリアント
    title: string;
    source: string; // 発信元（例: "運営 事務局"）
    important?: boolean; // タイトルを太字で強調するか（HTML版 feed-title / .regular の違い）
    hasAttachment?: boolean; // 添付あり（@ ミニバッジ表示）
    starred: boolean; // お気に入り
    checked: boolean; // チェック選択
};

// 種類フィルタのキー（HTML版の種類チェックボックス）
export type CategoryKey = "all" | "nechu" | "class" | "mu" | "grad";

// 発信者フィルタのキー（HTML版の発信者チェックボックス）
export type SenderKey = "master" | "sabari" | "mentor";

// フィルタの選択状態
export type NotificationFilterState = {
    categories: Record<CategoryKey, boolean>;
    senders: Record<SenderKey, boolean>;
    keyword: string;
    dateFrom: string;
    dateTo: string;
};

// 種類フィルタの表示ラベル
export const categoryLabel: Record<CategoryKey, string> = {
    all: "全体",
    nechu: "熱中全体",
    class: "POSSE③",
    mu: "MU",
    grad: "卒制",
};

// 発信者フィルタの表示ラベル
export const senderLabel: Record<SenderKey, string> = {
    master: "運営",
    sabari: "サバリ",
    mentor: "メンター",
};

// フィルタ初期状態（HTML版に合わせ「全体」「運営」を初期チェック）
export const initialFilterState: NotificationFilterState = {
    categories: { all: true, nechu: false, class: false, mu: false, grad: false },
    senders: { master: true, sabari: false, mentor: false },
    keyword: "",
    dateFrom: "",
    dateTo: "",
};
