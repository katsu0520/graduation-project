// タグ・役割バッジで使う分類型と色/ラベルのマッピング。
// 複数画面（ホーム/お知らせ一覧 等）で共有する。

// お知らせタグの色バリアント（#全体 / #MU / #卒制 など）
export type TagVariant = "mu" | "nechu" | "all" | "deadline" | "class" | "grad";

// 送信者の役割
export type SenderRole = "master" | "sabari" | "mentor";

// タグ色クラス（Tailwind の任意色クラス）
export const tagColorClass: Record<TagVariant, string> = {
    mu: "bg-[#e6f4fb] text-[#0b6b8a]",
    nechu: "bg-[#eaf7ee] text-[#2e7d32]",
    all: "bg-[#f3f4f6] text-[#4b5563]",
    deadline: "bg-[#fee2e2] text-[#b91c1c]",
    class: "bg-[#ede9fe] text-[#6d28d9]",
    grad: "bg-[#ffedd5] text-[#c2410c]",
};

// 役割の表示ラベル
export const roleLabel: Record<SenderRole, string> = {
    master: "運営",
    sabari: "サバリ",
    mentor: "メンター",
};
