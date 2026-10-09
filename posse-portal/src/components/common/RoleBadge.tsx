// 送信者のロール表示バッジ。
// お知らせ詳細／タスク詳細の送信者欄で共通利用する。
//
// 共通スタイルは元HTML .role-badge を踏襲:
//   padding:2px 8px; border-radius:10px; font-weight:700; font-size:12px; white-space:nowrap;
// 色は実データのロール名（05_roles.sql）に合わせて内部でマッピングする。
//   本部                 → 青系（元HTML role-sabari の #e0f2fe / #075985）
//   サーバントリーダー   → 黄系（元HTML role-master の #fef3c7 / #92400e）
//   夏ハッカソン運営2026 → 緑系
//   未知のロール         → 中立グレー
// ※ 空文字など「ロール無し」のときは呼び出し側で RoleBadge を描画しない運用とする。

type RoleBadgeProps = {
  // 表示するロール名（例: "本部" / "サーバントリーダー"）。
  role: string;
};

// ロール名ごとの背景色・文字色。元HTML の2色をベースに実ロールへ割り当てる。
const ROLE_CLASS: Record<string, string> = {
  本部: "bg-[#e0f2fe] text-[#075985]",
  サーバントリーダー: "bg-[#fef3c7] text-[#92400e]",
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
