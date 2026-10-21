// 新規登録（S2）向けの招待コード検証ユーティリティ。
//
// 方針: 元デザイン（signup.html）を踏襲したデモ用のクライアントサイド検証。
// 実運用では、サーバー側で発行・有効期限・使用回数を管理する前提（元コメントのとおり）。
// ここでは正規化して固定のデモコードと照合するだけ。

// デモ用の有効な招待コード（正規化後の形）。元HTMLの INVITES = ['POSSE2026']。
const VALID_INVITE_CODES = ["POSSE2026"];

// 入力コードの正規化（元HTMLの norm を踏襲）。
// NFKC 正規化 → 大文字化 → 空白・各種ハイフン/ダッシュ/長音を除去。
// 例: "posse-2026" / "ＰＯＳＳＥ－２０２６" / "posse 2026" → "POSSE2026"
export function normalizeInviteCode(input: string): string {
  return input
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s\-‐‑–—―−ー]/g, "");
}

// 招待コードが有効かどうか。入力は呼び出し側で trim 済みを想定。
export function isValidInviteCode(input: string): boolean {
  return VALID_INVITE_CODES.includes(normalizeInviteCode(input));
}
