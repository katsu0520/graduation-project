// ハッシュタグ表示（元HTML .hashtag 相当）。お知らせ／タスクの所属グループ名を「#グループ名」で表示する。
// 元HTML:
//   .hashtag {
//     display:inline-flex; align-items:center; justify-content:center;
//     width:92px; padding:2px 6px; border-radius:6px; font-weight:600; font-size:12px;
//     white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex-shrink:0;
//   }
// 色はタグ種別（tag-*）を廃止したため、元HTML で最も汎用的だった水色系（#EAF6FF / #0878BE）で固定する。
// 幅は元HTML どおり 92px 固定で、はみ出しは省略（…）する。
// ※ ラベルの「#」付与は呼び出し側ではなくこの部品で行う。

type HashtagProps = {
  // 表示するグループ名（例: "POSSE全体へのお知らせ"）。先頭に "#" を付けて表示する。
  label: string;
};

function Hashtag({ label }: HashtagProps) {
  return (
    <span className="inline-flex w-[92px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[#EAF6FF] px-[6px] py-[2px] text-[12px] font-semibold text-ellipsis whitespace-nowrap text-[#0878BE]">
      #{label}
    </span>
  );
}

export default Hashtag;
