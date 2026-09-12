import PageContainer from "@/components/common/PageContainer";
import NoticeBanner from "@/components/common/NoticeBanner";
import NoticeList, { type Notice } from "@/components/home/NoticeList";
import TaskList, { type Task } from "@/components/home/TaskList";

// 仮データ（フロント確認用）。件数は固定しない。将来はデータ取得に差し替える。
const tasks: Task[] = [
    {
        id: "t1",
        name: "JOB交流会",
        due: "8月25日（火） 12:00",
        dueVariant: "red",
        submitted: false,
    },
    {
        id: "t2",
        name: "夏ハッカソン　参加費振り込み",
        due: "8月23日（日） 23:59",
        dueVariant: "red",
        submitted: false,
    },
    {
        id: "t3",
        name: "9/7MUライトニングトーク　スライド作成",
        due: "9月7日(月)",
        dueVariant: "gray",
        submitted: false,
    },
    {
        id: "t4",
        name: "夏デラ集金の支払い",
        due: "追って通知",
        dueVariant: "gray",
        submitted: false,
    },
];

// 仮データ（フロント確認用）。件数は固定しない。将来はデータ取得に差し替える。
const notices: Notice[] = [
    {
        id: "n1",
        tag: "#全体",
        tagVariant: "all",
        title: "【大至急】夏ハッカソンの参加費の振り込みをお願いします",
        time: "今日 10:24",
        read: false,
    },
    {
        id: "n2",
        tag: "#MU",
        tagVariant: "mu",
        title: "MUの欠席回数について",
        time: "昨日",
        read: false,
    },
    {
        id: "n3",
        tag: "#全体",
        tagVariant: "all",
        title: "夏ハ参加費振込依頼",
        time: "8月10日",
        read: true,
    },
    {
        id: "n4",
        tag: "#締切",
        tagVariant: "deadline",
        title:
        "POSSEフェス 出欠フォームの回答をお願いします！🚨締切：7月19日（日）23:59🚨",
        time: "7月7日",
        read: true,
    },
    {
        id: "n5",
        tag: "#熱中ターム",
        tagVariant: "nechu",
        title: "POSSE道場からのお知らせ🥋",
        time: "8月10日",
        read: true,
    },
    {
        id: "n6",
        tag: "#熱中ターム",
        tagVariant: "nechu",
        title: "JOB交流会のお知らせ",
        time: "8月18日",
        read: false,
    },
    {
        id: "n7",
        tag: "#POSSE③",
        tagVariant: "class",
        title: "【8/31】夏のDX　直前リマインド🌻",
        time: "10月22日",
        read: true,
    },
    {
        id: "n8",
        tag: "#熱中ターム",
        tagVariant: "nechu",
        title: "【夏デラ集金のお知らせ】",
        time: "8月28日",
        read: false,
    },
    ];

    export default function Home() {
    return (
        <PageContainer>
        <NoticeBanner message="【重要なお知らせ】今日のMUはテスト期間のためお休みです。" />
        <TaskList tasks={tasks} />
        <NoticeList notices={notices} />
        </PageContainer>
    );
}
