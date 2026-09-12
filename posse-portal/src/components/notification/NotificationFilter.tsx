// お知らせ一覧の検索条件パネル。
// 種類 / 発信者のチェックボックス、フリーワード、掲示期間を指定できる。
// 状態は親（NotificationArchive）が保持し、この部品は表示と変更通知のみ行う。
"use client";

import {
    categoryLabel,
    senderLabel,
    type CategoryKey,
    type NotificationFilterState,
    type SenderKey,
} from "@/components/notification/types";

type NotificationFilterProps = {
    filter: NotificationFilterState;
    onChange: (next: NotificationFilterState) => void;
    onClear: () => void;
    onSearch: () => void;
};

const categoryKeys: CategoryKey[] = ["all", "nechu", "class", "mu", "grad"];
const senderKeys: SenderKey[] = ["master", "sabari", "mentor"];

function NotificationFilter({
    filter,
    onChange,
    onClear,
    onSearch,
}: NotificationFilterProps) {
    const toggleCategory = (key: CategoryKey) => {
        onChange({
            ...filter,
            categories: { ...filter.categories, [key]: !filter.categories[key] },
        });
    };

    const toggleSender = (key: SenderKey) => {
        onChange({
            ...filter,
            senders: { ...filter.senders, [key]: !filter.senders[key] },
        });
    };

    return (
        <div className="flex w-full flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6">
            {/* ヘッダー */}
            <div className="flex items-center gap-2">
                <span className="text-[#0071bc]">🔧</span>
                <span className="text-[17px] font-bold text-[#2b2b2b]">
                    検索条件の指定
                </span>
            </div>

            <div className="flex w-full flex-col gap-4">
                {/* 種類 */}
                <div className="flex w-full items-center gap-8">
                    <div className="w-[120px] shrink-0 font-semibold text-[#2b2b2b]">
                        種類
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        {categoryKeys.map((key) => (
                            <label
                                key={key}
                                className="flex cursor-pointer items-center gap-1.5"
                            >
                                <input
                                    type="checkbox"
                                    className="size-4 accent-[#0071bc]"
                                    checked={filter.categories[key]}
                                    onChange={() => toggleCategory(key)}
                                />
                                <span className="text-[#2b2b2b]">
                                    {categoryLabel[key]}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* 発信者 */}
                <div className="flex w-full items-center gap-8">
                    <div className="w-[120px] shrink-0 font-semibold text-[#2b2b2b]">
                        発信者
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        {senderKeys.map((key) => (
                            <label
                                key={key}
                                className="flex cursor-pointer items-center gap-1.5"
                            >
                                <input
                                    type="checkbox"
                                    className="size-4 accent-[#0071bc]"
                                    checked={filter.senders[key]}
                                    onChange={() => toggleSender(key)}
                                />
                                <span className="text-[#2b2b2b]">
                                    {senderLabel[key]}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* フリーワード / 掲示期間 */}
                <div className="flex w-full items-start gap-5">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-400">
                            フリーワード
                        </label>
                        <input
                            type="text"
                            className="h-9 w-full rounded-md border border-gray-200 bg-[#f7f9fa] px-3 text-base text-[#2b2b2b] placeholder:text-gray-400"
                            placeholder="キーワードを入力"
                            value={filter.keyword}
                            onChange={(e) =>
                                onChange({ ...filter, keyword: e.target.value })
                            }
                        />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-400">
                            掲示期間
                        </label>
                        <div className="flex w-full items-center gap-2">
                            <input
                                type="text"
                                className="h-9 flex-1 rounded-md border border-gray-200 bg-[#f7f9fa] px-3 text-base text-[#2b2b2b] placeholder:text-gray-400"
                                placeholder="2026/10/01"
                                value={filter.dateFrom}
                                onChange={(e) =>
                                    onChange({ ...filter, dateFrom: e.target.value })
                                }
                            />
                            <span className="shrink-0 text-gray-400">〜</span>
                            <input
                                type="text"
                                className="h-9 flex-1 rounded-md border border-gray-200 bg-[#f7f9fa] px-3 text-base text-[#2b2b2b] placeholder:text-gray-400"
                                placeholder="2026/10/31"
                                value={filter.dateTo}
                                onChange={(e) =>
                                    onChange({ ...filter, dateTo: e.target.value })
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* アクション */}
            <div className="flex w-full justify-end gap-3 border-t border-gray-200 pt-4">
                <button
                    type="button"
                    onClick={onClear}
                    className="rounded-md border border-gray-200 bg-white px-5 py-2.5 font-semibold text-[#2b2b2b] hover:bg-gray-100"
                >
                    条件をクリア
                </button>
                <button
                    type="button"
                    onClick={onSearch}
                    className="rounded-md bg-[#0071bc] px-7 py-2.5 font-semibold text-white hover:bg-[#005a96]"
                >
                    検索する
                </button>
            </div>
        </div>
    );
}

export default NotificationFilter;
