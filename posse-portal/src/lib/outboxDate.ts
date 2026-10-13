// lib/outboxDate.ts
// 情報発信画面で使う日付ヘルパー（元HTML の NOW / pad / ymd / addDays / fmtMD / recUntil / recLabel 相当）。
// デモ用に「現在日時」を固定しているのは元HTML と同じ（NOW）。

// デモ用の現在日時（元HTML const NOW = new Date(2026, 8, 7, 12, 0)）。
export const NOW = new Date(2026, 8, 7, 12, 0);

// 2桁ゼロ埋め（元HTML pad）。
export const pad = (n: number): string => String(n).padStart(2, "0");

// YYYY-MM-DD（元HTML ymd）。input[type=date] の値や比較に使う。
export const ymd = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// 日付を n 日進める（元HTML addDays）。
export const addDays = (d: Date, n: number): Date => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

// MM/DD（元HTML fmtMD）。
export const fmtMD = (d: Date): string =>
  `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;

// MM/DD HH:mm（元HTML fmt）。やることの期限表示などに使う。
export const fmtDateTime = (value: string): string => {
  const d = new Date(value);
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
};

// 「今週のおすすめ」の掲載期間（元HTML st.recWeeks: 1 | 2 | 'date'）。
export type RecWeeks = 1 | 2 | "date";

// 掲載の最終日（元HTML recUntil）。
//   数値（週）… NOW から weeks*7 日後。
//   'date'   … recDate（YYYY-MM-DD）のその日の終わり（23:59:59）。未入力は null。
export const recUntil = (weeks: RecWeeks, recDate: string): Date | null => {
  if (weeks === "date") {
    if (!recDate) return null;
    const p = recDate.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59);
  }
  return addDays(NOW, weeks * 7);
};

// 掲載期間ラベル（元HTML recLabel）。
export const recLabel = (weeks: RecWeeks): string =>
  weeks === "date" ? "日付を指定" : `${weeks}週間`;

// バナーの掲載状態（元HTML bnStatus）。from/to は YYYY-MM-DD。
//   end  : 期限切れ（to < 今日）
//   plan : 掲載予定（from > 今日）
//   live : 掲載中（それ以外）
export type BannerStatus = "live" | "plan" | "end";

export const bannerStatus = (from: string, to: string): BannerStatus => {
  const t = ymd(NOW);
  if (to < t) return "end";
  if (from > t) return "plan";
  return "live";
};
