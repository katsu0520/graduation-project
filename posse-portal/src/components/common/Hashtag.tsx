// ハッシュタグ表示（元HTML .hashtag 相当）。お知らせ／タスクの所属グループ名を「#グループ名」で表示する。
// 元HTML:
//   .hashtag {
//     display:inline-flex; align-items:center;
//     padding:2px 6px; border-radius:6px; font-weight:600; font-size:12px; white-space:nowrap;
//   }
// 色はタグ種別（tag-*）を廃止したため、元HTML で最も汎用的だった水色系（#EAF6FF / #0878BE）で固定する。
// 配置は中央寄せ（justify-center）。短いタグは min-w-[92px] の幅内で中央に表示され、
// 文字数が多いタグは w-fit で内容幅まで伸び、省略（ellipsis）せず全文表示する（切れない）。
// ※ ラベルの「#」付与は呼び出し側ではなくこの部品で行う。

type HashtagProps = {
  // 表示するグループ名（例: "POSSE全体へのお知らせ"）。先頭に "#" を付けて表示する。
  label: string;
};

function Hashtag({ label }: HashtagProps) {
  return (
    <span className="inline-flex w-fit min-w-[92px] shrink-0 items-center justify-center rounded-[6px] bg-[#EAF6FF] px-[6px] py-[2px] text-[12px] font-semibold whitespace-nowrap text-[#0878BE]">
      #{label}
    </span>
  );
}

export default Hashtag;
