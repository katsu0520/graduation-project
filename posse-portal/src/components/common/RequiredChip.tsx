// タスクの必須/任意チップ（元HTML .required-chip）。
// 元HTML:
//   .required-chip          { display:inline-flex; padding:2px 8px; border-radius:4px; font-weight:700; font-size:12px; }
//   .required-chip.required { background:#fff0f0; color:var(--red)=#f05b68; }
//   .required-chip.optional { background:#f3f4f6; color:#4b5563; }
// ※ required フラグを受け取って見た目を出すだけの表示部品。

type RequiredChipProps = {
  // true なら「必須」、false なら「任意」を表示する。
  required: boolean;
};

function RequiredChip({ required }: RequiredChipProps) {
  const variantClass = required
    ? "bg-[#fff0f0] text-red"
    : "bg-[#f3f4f6] text-[#4b5563]";

  return (
    <span
      className={`inline-flex rounded-[4px] px-[8px] py-[2px] text-[12px] font-bold ${variantClass}`}
    >
      {required ? "必須" : "任意"}
    </span>
  );
}

export default RequiredChip;
