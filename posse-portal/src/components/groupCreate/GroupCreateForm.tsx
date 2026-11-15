"use client";

// グループ作成タブ（元HTML #page-root）。
// 元HTMLと同じ順序で4枚のカードを並べ、フォームの入力値をここでまとめて持つ。
//   基本情報（Issue2）／格納先フォルダ（Issue3）／メンバー招待（Issue4）／お知らせ同時送信（Issue5）
// タブを切り替えてもこのコンポーネントはアンマウントされないため、入力値は保たれる。

import { useState } from "react";
import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import GroupBasicInfoSection from "@/components/groupCreate/GroupBasicInfoSection";
import { SectionIcon } from "@/components/groupCreate/icons";
import type { GroupBasicInfo } from "@/types/groupCreate";

// 年度末（3/31）。4月以降は翌年の3/31（元HTML fyEnd）。today は YYYY-MM-DD。
function fiscalYearEnd(today: string): string {
  const [year, month] = today.split("-").map(Number);
  return `${month >= 4 ? year + 1 : year}-03-31`;
}

type GroupCreateFormProps = {
  // 今日の日付（YYYY-MM-DD・日本時間）。公開期間の初期値と下限に使う。
  today: string;
  onToast: (message: string) => void;
};

function GroupCreateForm({ today, onToast }: GroupCreateFormProps) {
  const [basic, setBasic] = useState<GroupBasicInfo>(() => ({
    name: "",
    hashtag: "",
    description: "",
    category: "posse_group",
    imageDataUrl: null,
    endsOn: fiscalYearEnd(today),
  }));

  const updateBasic = (patch: Partial<GroupBasicInfo>) =>
    setBasic((prev) => ({ ...prev, ...patch }));

  return (
    <>
      <GroupBasicInfoSection
        value={basic}
        onChange={updateBasic}
        minEndsOn={today}
        onToast={onToast}
      />

      <GroupCreateSection
        icon={<SectionIcon name="folder" />}
        title="グループの格納先フォルダ"
        description="このグループを格納するフォルダです。フォルダを1つ選んでください。"
      />

      <GroupCreateSection
        icon={<SectionIcon name="users" />}
        title="メンバーを招待"
        description="チェックを入れた人だけが、このグループを見られます。「編集権限」を付けた人は、お知らせの発信やグループの設定変更もできます。"
      />

      <GroupCreateSection
        icon={<SectionIcon name="bell" />}
        title="お知らせを一緒に送る"
        titleExtra={
          // 元: .opt { inline-flex / items-center / h:20px / padding:0 8px / radius:6px /
          //            bg:var(--mist)=#EAF5FB / color:var(--muted)=#718096 / 11.5px / 700 }
          <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#EAF5FB] px-[8px] text-[11.5px] font-bold text-[#718096]">
            任意
          </span>
        }
        description="グループを作るのと同時に、最初のお知らせを送ることができます。送らずに作成して、あとから発信することもできます。"
      />
    </>
  );
}

export default GroupCreateForm;
