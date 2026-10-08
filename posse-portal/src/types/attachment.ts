// 添付ファイル1件分の型。お知らせ・タスクのどちらからも参照する共通型。
// 元HTML attachments: [{ name, url }] に対応。
// 表示部品（AttachmentList 等）ではなく types 配下に置き、
// 型が特定のコンポーネント実装に依存しないようにする。

export type Attachment = {
  // 表示するファイル名（例: "夏デラ参加費　支払いガイド.pdf"）。
  name: string;
  // ダウンロード/遷移先 URL。バックエンド接続前は "#" のプレースホルダでよい。
  url: string;
};
