// 履歴一覧（元HTML の #history-list / .h-row）。
// 操作種別・対象者・日時・操作した本部の名前を表示する。0 件のときは空表示。

import { formatHistoryTime, HISTORY_TYPE_LABEL } from "@/lib/userHistory";
import type { UserHistoryEntry, UserHistoryType } from "@/types/userManagement";

type UserHistoryListProps = {
  // 表示する履歴（過去 1 週間・新しい順に整えて渡す）。
  entries: UserHistoryEntry[];
  // 日時の「今日 / 昨日」判定の基準時刻。
  now: number;
};

// 元: .h-type.join / .withdraw / .role
const TYPE_CLASS: Record<UserHistoryType, string> = {
  join: "bg-[#E8F7F0] text-[#237A57]",
  withdraw: "bg-[#FFF0F2] text-[#C73646]",
  role: "bg-sky text-brand",
};

function describe(entry: UserHistoryEntry) {
  const who = (
    <>
      <b className="font-bold">{entry.name}</b> さん
    </>
  );
  switch (entry.type) {
    case "join":
      return <>{who}が新しく登録しました</>;
    case "withdraw":
      return <>{who}の退会処理が行われました</>;
    case "role":
      return (
        <>
          {who}のロールが変更されました（{entry.detail}）
        </>
      );
  }
}

function UserHistoryList({ entries, now }: UserHistoryListProps) {
  return (
    // 元: .results-table（border / radius:12 / overflow:auto）
    <div className="border-border w-full overflow-auto rounded-[12px] border">
      {entries.length === 0 ? (
        // 元: .h-empty
        <div className="text-muted p-[26px] text-center text-[13.5px]">
          過去1週間の履歴はありません
        </div>
      ) : (
        <ul>
          {entries.map((entry) => (
            // 元: .h-row（flex / gap:14 / px:18 / py:14 / min-h:64 / 最後の行は下線なし）
            <li
              key={entry.id}
              className="border-border flex min-h-[64px] items-center gap-[14px] border-b px-[18px] py-[14px] text-[14px] last:border-b-0"
            >
              <span
                className={`inline-flex h-[24px] w-[84px] flex-none items-center justify-center rounded-[6px] text-[12px] font-bold ${TYPE_CLASS[entry.type]}`}
              >
                {HISTORY_TYPE_LABEL[entry.type]}
              </span>
              <div className="min-w-0 flex-1 leading-[1.6]">
                {describe(entry)}
                {entry.by && (
                  <span className="text-muted block text-[12.5px] font-medium">
                    処理した本部：{entry.by}
                  </span>
                )}
              </div>
              <span className="text-muted flex-none text-[13px] font-semibold whitespace-nowrap">
                {formatHistoryTime(entry.at, now)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default UserHistoryList;
