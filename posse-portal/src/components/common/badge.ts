// タグ・役割バッジで使う汎用の分類型と色/ラベルのマッピング。
// 複数画面（ホーム/グループ/情報発信 等）で共有する。

// タグの色バリアント（#全体 / #MU など）
export type TagVariant = "mu" | "nechu" | "all" | "deadline" | "class";

// 送信者の役割
export type SenderRole = "master" | "sabari";

// タグ色クラス（Tailwind の任意色クラス）
export const tagColorClass: Record<TagVariant, string> = {
    mu: "bg-[#e6f4fb] text-[#0b6b8a]",
    nechu: "bg-[#eaf7ee] text-[#2e7d32]",
    all: "bg-[#f3f4f6] text-[#4b5563]",
    deadline: "bg-[#fee2e2] text-[#b91c1c]",
    class: "bg-[#ede9fe] text-[#6d28d9]",
};

// 役割バッジ色クラス
export const roleBadgeClass: Record<SenderRole, string> = {
    master: "bg-[#fef3c7] text-[#92400e]",
    sabari: "bg-[#e0f2fe] text-[#075985]",
};

// 役割の表示ラベル
export const roleLabel: Record<SenderRole, string> = {
    master: "マスター",
    sabari: "サバリ",
};

// ===== タスク一覧用（feature/40 で追加） =====
// タスクの属性タグ（#個人宛 / #全体向け / #熱中ターム / #所属クラス）。
// お知らせタグ（TagVariant）とは意味が異なるため別キーで管理し、色のみ共有する。
export type TaskTagVariant = "personal" | "all" | "term" | "class";

// タスク属性タグの色クラス。上記 tagColorClass と同じパレットを踏襲する。
export const taskTagColorClass: Record<TaskTagVariant, string> = {
    personal: "bg-[#e6f4fb] text-[#0b6b8a]",
    all: "bg-[#f3f4f6] text-[#4b5563]",
    term: "bg-[#eaf7ee] text-[#2e7d32]",
    class: "bg-[#ede9fe] text-[#6d28d9]",
};

// タスクの提出ステータス
export type TaskStatusVariant = "not-submitted" | "submitted";

// ステータスバッジの色クラス
export const taskStatusColorClass: Record<TaskStatusVariant, string> = {
    "not-submitted": "bg-[#fff0f0] text-[#ff5c5c]",
    submitted: "bg-[#eaf7ee] text-[#2e7d32]",
};

// ステータスの表示ラベル
export const taskStatusLabel: Record<TaskStatusVariant, string> = {
    "not-submitted": "未提出",
    submitted: "提出済み",
};

// 共通のアクセント色（赤ドット・重要強調などで使用）
export const accentRed = "#ff5c5c";
