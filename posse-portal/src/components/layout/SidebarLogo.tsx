// 新デザインサイドバーのロゴ。円形 conic-gradient アイコン + POSSE/PORT の2段テキスト。
// 元デザインの .logo-section / .logo-icon / .logo-text の px・色をそのまま再現。

function SidebarLogo() {
  return (
    <div className="flex items-center gap-[8px] px-[6px] pt-0 pb-[22px]">
      {/* .logo-icon: 30px 円 conic-gradient + 内側の白いリング */}
      <div
        className="size-[30px] shrink-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 210deg, #8DDBEA, #1683D8 55%, #173B63 100%)",
          boxShadow: "inset 0 0 0 2px rgba(255,255,255,.5)",
        }}
      />
      {/* .logo-text: line-height:1 の2段組 */}
      <div className="flex flex-col leading-none">
        <span className="text-brand-deep text-[17px] font-extrabold tracking-[0.5px]">
          POSSE
        </span>
        <span className="text-brand text-[10px] font-semibold tracking-[3px]">
          PORT
        </span>
      </div>
    </div>
  );
}

export default SidebarLogo;
