// ヘッダーに表示する現在ユーザーの情報。
// Supabase の profiles / roles / class_rooms / periods（supabase/migrations）に対応。
// バックエンド接続前はダミーデータ（src/lib/dummy/userData.ts）で代用する。

// ヘッダーのバッジに出すロール種別。元デザインの badge-sabari / badge-honbu に対応。
// （夏ハッカソン運営などバッジ表示しないロールはここに含めない）
export type BadgeRole = "sabari" | "honbu";

export type CurrentUser = {
  id: string;
  name: string;
  // バッジ表示するロール（無ければ空配列）。
  badgeRoles: BadgeRole[];
  // 所属ターム表示（例: "熱中ターム"）。無ければ null。
  term: string | null;
  // 期の表示（例: "6.0期生"）。
  periodLabel: string;
  // クラス表示（例: "POSSE①"）。
  className: string;
};
