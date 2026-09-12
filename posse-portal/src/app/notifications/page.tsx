import PageContainer from "@/components/common/PageContainer";
import NotificationArchive from "@/components/notification/NotificationArchive";
import type { NotificationItem } from "@/components/notification/types";

// 仮データ（フロント確認用）。HTML版の7件を再現。将来はデータ取得に差し替える。
const notifications: NotificationItem[] = [
    {
        id: "n1",
        date: "2026/08/25",
        tag: "#全体",
        tagVariant: "all",
        title: "【大至急】夏ハッカソンの参加費の振り込みをお願いします",
        source: "運営 事務局",
        important: true,
        hasAttachment: true,
        starred: true,
        checked: true,
    },
    {
        id: "n2",
        date: "2026/08/24",
        tag: "#MU",
        tagVariant: "mu",
        title: "MUの欠席回数について",
        source: "メンター",
        important: true,
        hasAttachment: true,
        starred: false,
        checked: false,
    },
    {
        id: "n3",
        date: "2026/08/22",
        tag: "#POSSE③",
        tagVariant: "class",
        title: "【8/31】夏のDX　直前リマインド🌻",
        source: "運営 事務局",
        important: true,
        hasAttachment: false,
        starred: false,
        checked: false,
    },
    {
        id: "n4",
        date: "2026/08/18",
        tag: "#熱中ターム",
        tagVariant: "nechu",
        title: "JOB交流会のお知らせ",
        source: "運営 事務局",
        important: false,
        hasAttachment: false,
        starred: false,
        checked: false,
    },
    {
        id: "n5",
        date: "2026/08/10",
        tag: "#全体",
        tagVariant: "all",
        title: "夏ハ参加費振込依頼",
        source: "運営 事務局",
        important: false,
        hasAttachment: false,
        starred: false,
        checked: false,
    },
    {
        id: "n6",
        date: "2026/08/10",
        tag: "#熱中ターム",
        tagVariant: "nechu",
        title: "POSSE道場からのお知らせ🥋",
        source: "運営 事務局",
        important: false,
        hasAttachment: false,
        starred: false,
        checked: false,
    },
    {
        id: "n7",
        date: "2026/07/07",
        tag: "#締切",
        tagVariant: "deadline",
        title:
            "POSSEフェス 出欠フォームの回答をお願いします！🚨締切：7月19日（日）23:59🚨",
        source: "運営 事務局",
        important: false,
        hasAttachment: false,
        starred: false,
        checked: false,
    },
];

export default function NotificationsPage() {
    return (
        <PageContainer>
            {/* ページ見出し */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-[#2b2b2b]">お知らせ一覧</h1>
                <p className="text-base text-gray-400">
                    全カテゴリのお知らせから検索・フィルタリングできます。
                </p>
            </div>

            {/* 検索条件 / 結果 / ページネーション */}
            <NotificationArchive notifications={notifications} pageSize={6} />
        </PageContainer>
    );
}
