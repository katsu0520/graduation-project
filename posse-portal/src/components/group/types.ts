// グループ一覧で扱うツリーノードの型定義。
// HTML版の hqTrees / posseArchiveChildren のデータ構造を型化したもの。

// フォルダアイコンの色バリアント
export type FolderColor = "neutral" | "hbs" | "mu" | "yokomoku" | "hq";

// ノードの種類
// - folder: 掘り下げ可能なフォルダ（クリックで中へ）
// - group:  末端のグループ（リンク先。今回はリンク空）
// - section: 見出し付きのまとまり（定例グループ / 臨時イベント 等）
export type NodeKind = "folder" | "group" | "section";

// ツリーノード
export type GroupNode = {
    id: string;
    kind: NodeKind;
    name: string;
    color?: FolderColor;
    meta?: string; // 更新日など（例: "本日更新" / "2日前"）
    desc?: string; // section の説明文
    unread?: boolean; // 未読ドット
    viewOnly?: boolean; // 「閲覧のみ」バッジ（アーカイブ）
    children?: GroupNode[];
};

// モード
export type GroupModeKey = "posse" | "hq";

// タブ
export type GroupTabKey = "groups" | "archive";
