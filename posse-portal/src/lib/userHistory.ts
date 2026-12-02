// ユーザー管理の履歴（過去 1 週間分）の整形ヘルパー。
import type { UserHistoryEntry, UserHistoryType } from "@/types/userManagement";

const HOUR = 3600e3;
const DAY = 24 * HOUR;

// 履歴として見せる期間（過去 1 週間）。
export const HISTORY_RANGE_MS = 7 * DAY;

export const HISTORY_TYPE_LABEL: Record<UserHistoryType, string> = {
  join: "新規登録",
  withdraw: "退会処理",
  role: "ロール変更",
};

// 過去 1 週間のものだけを新しい順に並べる。
export function recentHistory(
  entries: UserHistoryEntry[],
  now: number,
): UserHistoryEntry[] {
  return entries
    .filter((e) => now - e.at <= HISTORY_RANGE_MS)
    .sort((a, b) => b.at - a.at);
}

const pad = (n: number) => String(n).padStart(2, "0");
const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0);

// 今日 / 昨日は「今日 09:30」形式、それ以前は「11/20 09:30」形式。
export function formatHistoryTime(at: number, now: number): string {
  const d = new Date(at);
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const diff = Math.round((startOfDay(now) - startOfDay(at)) / DAY);
  if (diff === 0) return `今日 ${hm}`;
  if (diff === 1) return `昨日 ${hm}`;
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${hm}`;
}

// ダミー履歴（元HTML の historyData）。基準時刻からの相対で作る。本番では API の履歴に置き換える。
export function createDummyHistory(now: number): UserHistoryEntry[] {
  return [
    { id: "h1", type: "join", name: "中島奏", at: now - 2 * HOUR },
    {
      id: "h2",
      type: "withdraw",
      name: "岡田陸",
      at: now - DAY - 3 * HOUR,
      by: "山田花子",
    },
    {
      id: "h3",
      type: "role",
      name: "小林綾",
      at: now - 2 * DAY - 5 * HOUR,
      by: "山田太郎",
      detail: "メンバー → サバリ",
    },
    { id: "h4", type: "join", name: "原田美優", at: now - 4 * DAY },
    {
      id: "h5",
      type: "withdraw",
      name: "三浦健",
      at: now - 6 * DAY - 2 * HOUR,
      by: "山田太郎",
    },
    // 1 週間より前（一覧には出ない）
    { id: "h6", type: "join", name: "古川亮", at: now - 9 * DAY },
  ];
}
