"use client";

// グループ作成タブ（元HTML #page-root）。
// 元HTMLと同じ順序で4枚のカードを並べる。各カードの中身は後続Issueで実装する。
//   基本情報（Issue2）／格納先フォルダ（Issue3）／メンバー招待（Issue4）／お知らせ同時送信（Issue5）

import GroupCreateSection from "@/components/groupCreate/GroupCreateSection";
import { SectionIcon } from "@/components/groupCreate/icons";

function GroupCreateForm() {
  return (
    <>
      <GroupCreateSection
        overHero
        icon={<SectionIcon name="info" />}
        title="基本情報"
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
