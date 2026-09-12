import PageContainer from "@/components/common/PageContainer";
import TaskArchive from "@/components/task/TaskArchive";
import type { TaskItem } from "@/components/task/types";

// 仮データ（フロント確認用）。件数は固定しない。将来はデータ取得に差し替える。
// HTML版の6件を再現。
const tasks: TaskItem[] = [
    {
        id: "t1",
        tag: "term",
        tagLabel: "#熱中ターム",
        name: "第1週日報提出",
        status: "not-submitted",
        due: "今日 23:59まで",
        dueVariant: "red",
        overdue: false,
        required: true,
    },
    {
        id: "t2",
        tag: "all",
        tagLabel: "#全体向け",
        name: "開発環境構築チェック",
        status: "not-submitted",
        due: "10月28日(金)まで",
        dueVariant: "gray",
        overdue: false,
        required: false,
    },
    {
        id: "t3",
        tag: "term",
        tagLabel: "#熱中ターム",
        name: "事前課題フィードバック確認(必須)",
        status: "not-submitted",
        due: "10月20日(期限超過)",
        dueVariant: "red",
        overdue: true,
        required: true,
    },
    {
        id: "t4",
        tag: "class",
        tagLabel: "#所属クラス",
        name: "LT大会エントリーシート(任意)",
        status: "not-submitted",
        due: "10月15日(期限超過)",
        dueVariant: "gray",
        overdue: true,
        required: false,
    },
    {
        id: "t5",
        tag: "personal",
        tagLabel: "#個人宛",
        name: "今週の事前課題振り返り",
        status: "submitted",
        due: "10月26日 提出",
        dueVariant: "done",
        overdue: false,
        required: false,
    },
    {
        id: "t6",
        tag: "personal",
        tagLabel: "#個人宛",
        name: "キックオフ自己紹介シート",
        status: "submitted",
        due: "10月13日 提出",
        dueVariant: "done",
        overdue: true,
        required: false,
    },
];

export default function TaskPage() {
    return (
        <PageContainer>
            {/* ページ見出し */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-[#2b2b2b]">タスク一覧</h1>
                <p className="text-base text-gray-400">
                    未提出タスクと過去のタスクをまとめて確認できます。
                </p>
            </div>

            {/* タブ / 表 / ページネーション */}
            <TaskArchive tasks={tasks} pageSize={5} />
        </PageContainer>
    );
}
