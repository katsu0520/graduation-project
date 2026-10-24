// 送信者のロール表示バッジ。
// お知らせ詳細／タスク詳細の送信者欄で共通利用する。
//
// 共通スタイルは元HTML .role-badge を踏襲:
//   padding:2px 8px; border-radius:10px; font-weight:700; font-size:12px; white-space:nowrap;
// 色は実データのロール名（05_roles.sql）に合わせて内部でマッピングする。
// 色はヘッダーのロールバッジ（グレー/白）に統一する:
//   本部                 → 薄い青灰（#EEF3F8 / #4F6A85 / 枠 #D6E0EA）
//   サバリ               → 白地（白 / #6C8097 / 枠 #DCE5EE）
//   夏ハッカソン運営2026 → 緑系
//   未知のロール         → 中立グレー
// ※ 空文字など「ロール無し」のときは呼び出し側で RoleBadge を描画しない運用とする。

type RoleBadgeProps = {
  // 表示するロール名（例: "本部" / "サーバントリーダー"）。
  role: string;
};

// ロール名ごとの背景色・文字色。ヘッダーのロールバッジ（グレー/白）に統一する。
//   本部  : 薄い青灰背景 #EEF3F8 / 灰青文字 #4F6A85 / 薄枠 #D6E0EA
//   サバリ: 白地 / 灰色文字 #6C8097 / 薄枠 #DCE5EE
const ROLE_CLASS: Record<string, string> = {
  本部: "border border-[#D6E0EA] bg-[#EEF3F8] text-[#4F6A85]",
  サバリ: "border border-[#DCE5EE] bg-white text-[#6C8097]",
  夏ハッカソン運営2026: "bg-[#dcfce7] text-[#166534]",
};

// 未知のロールに使う中立色。
const FALLBACK_CLASS = "bg-[#f3f4f6] text-[#4b5563]";

function RoleBadge({ role }: RoleBadgeProps) {
  const colorClass = ROLE_CLASS[role] ?? FALLBACK_CLASS;

  return (
    <span
      className={`inline-flex rounded-[10px] px-[8px] py-[2px] text-[12px] font-bold whitespace-nowrap ${colorClass}`}
    >
      {role}
    </span>
  );
}

export default RoleBadge;
