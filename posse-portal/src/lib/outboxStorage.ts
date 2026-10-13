// lib/outboxStorage.ts
// 発信したお知らせ・バナーのローカル保存（元HTML の KEY_OUT / KEY_BN / ls）。
// バックエンド未接続のデモとして localStorage に積む。接続時はリポジトリ実装へ差し替える。

// 保存キー（元HTML KEY_OUT / KEY_BN）。
export const KEY_OUT = "posse-port:outbox";
export const KEY_BN = "posse-port:banners";

// 発信したお知らせ1件の保存形（元HTML doSend の rec）。
export type OutboxRecord = {
  id: string;
  mode: "group" | "dm";
  // グループ配信時のみ。先頭グループを代表に持ちつつ、全 id/名前も保持。
  groupId: string | null;
  groupName: string | null;
  groupIds: string[] | null;
  groupNames: string[] | null;
  asRole: string;
  sender: string;
  title: string;
  body: string;
  files: string[];
  task: {
    title: string;
    body: string;
    due: string;
    form: string;
    required: boolean;
  } | null;
  // DM 時のみ、宛先 id 配列。
  recipients: string[] | null;
  // 「今週のおすすめ」掲載最終日（ISO）。載せないときは null。
  featuredUntil: string | null;
  sentAt: string;
};

// localStorage の読み書き（元HTML ls）。失敗しても例外を投げず空配列／false を返す。
export const lsGet = <T,>(key: string): T[] => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T[]) : [];
  } catch {
    return [];
  }
};

export const lsSet = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

// 新しいお知らせを localStorage の先頭に積む（元HTML doSend の ls.get→unshift→ls.set）。
// id・sentAt の生成（Date 依存の副作用）はコンポーネント外のこの関数に閉じ込める。
// 保存できたら true、できなければ false（容量超過など）。
export const saveOutboxRecord = (
  record: Omit<OutboxRecord, "id" | "sentAt">,
): boolean => {
  const full: OutboxRecord = {
    ...record,
    id: "ob" + Date.now(),
    sentAt: new Date().toISOString(),
  };
  const all = lsGet<OutboxRecord>(KEY_OUT);
  all.unshift(full);
  return lsSet(KEY_OUT, all);
};
