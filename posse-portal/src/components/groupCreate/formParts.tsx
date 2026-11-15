// グループ作成フォームの各カードで共通に使う入力欄の見た目（元HTML .field / .req / .opt / .input / .err-msg）。
//
// 元HTML（後勝ちの上書き適用後の最終値）:
//   .field > label, .field-label { flex / items-center / gap:8px / flex-wrap / row-gap:2px / 700 / 14.5px / #17324D }
//   .req   { inline-flex / items-center / h:20px / padding:0 8px / radius:6px / bg:#FFF0F1 / #F05B68 / 11.5px / 700 }
//   .opt   { inline-flex / items-center / h:20px / padding:0 8px / radius:6px / bg:#EAF5FB / #718096 / 11.5px / 700 }
//   .input { w:100% / border:1px solid #E3EDF4 / radius:12px / bg:#fff / 15px / #17324D / padding:0 14px }
//          ::placeholder { #AAB7C4 }  :focus { outline:none / border:#1683D8 / shadow:0 0 0 3px rgba(22,131,216,.12) }
//   .field.error .input { border:#F05B68 / shadow:0 0 0 3px rgba(240,91,104,.10) }
//          ※ .field.error .input は :focus より詳細度が高いため、エラー中はフォーカスしても赤のまま。
//   .err-msg { 12.5px / 700 / #F05B68 }

export const labelClass =
  "flex flex-wrap items-center gap-x-[8px] gap-y-[2px] text-[14.5px] leading-[normal] font-bold text-[#17324D]";

// エラー時の枠（入力欄・ツリーの枠で共通）。
export const errorBorderClass =
  "border-[#F05B68] shadow-[0_0_0_3px_rgba(240,91,104,0.10)]";

// 入力欄の共通クラス。高さ・余白は使う側で足す。
export function inputClass(hasError: boolean): string {
  return `w-full rounded-[12px] border border-solid bg-[#FFFFFF] px-[14px] text-[15px] text-[#17324D] placeholder:text-[#AAB7C4] focus:outline-none ${
    hasError
      ? errorBorderClass
      : "border-[#E3EDF4] focus:border-[#1683D8] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)]"
  }`;
}

export function RequiredBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold text-[#F05B68]">
      必須
    </span>
  );
}

export function OptionalBadge() {
  return (
    <span className="inline-flex h-[20px] items-center rounded-[6px] bg-[#EAF5FB] px-[8px] text-[11.5px] font-bold text-[#718096]">
      任意
    </span>
  );
}

// 入力欄の下に出すエラーメッセージ。message が無いときは何も出さない。
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="text-[12.5px] font-bold text-[#F05B68]">
      {message}
    </div>
  );
}

// 下部の操作バー・ダイアログのボタン（元HTML .btn-secondary / .btn-primary）。
//   .btn-secondary { bg:#fff / border:1px solid #E3EDF4 / radius:12px / h:46px / padding:0 24px / 700 / 15px / #334155 }
//                  :hover { bg:#F5FAFE }
//   .btn-primary   { inline-flex / items-center / gap:8px / bg:#1683D8 / border:none / radius:12px / h:46px / padding:0 28px /
//                    700 / 15px / #fff / shadow:0 4px 14px rgba(22,131,216,.25) } :hover { bg:#0878BE } svg { 18px }
//   .btn-primary.danger { bg:#F05B68 } :hover { bg:#d94856 }
export const btnSecondaryClass =
  "h-[46px] cursor-pointer rounded-[12px] border border-solid border-[#E3EDF4] bg-[#FFFFFF] px-[24px] text-[15px] leading-[normal] font-bold text-[#334155] hover:bg-[#F5FAFE]";

export function btnPrimaryClass(danger = false): string {
  return `inline-flex h-[46px] cursor-pointer items-center gap-[8px] rounded-[12px] border-none px-[28px] text-[15px] leading-[normal] font-bold text-[#FFFFFF] shadow-[0_4px_14px_rgba(22,131,216,0.25)] ${
    danger
      ? "bg-[#F05B68] hover:bg-[#D94856]"
      : "bg-[#1683D8] hover:bg-[#0878BE]"
  }`;
}
