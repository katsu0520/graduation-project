import TaskPageContainer from "@/components/task/TaskPageContainer";
import TaskPageHeader from "@/components/task/TaskPageHeader";
import TaskArchive from "@/components/task/TaskArchive";
import type { TaskItem } from "@/components/task/types";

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
    <TaskPageContainer>
      <TaskPageHeader />

      <TaskArchive tasks={tasks} pageSize={5} />
    </TaskPageContainer>
  );
}
