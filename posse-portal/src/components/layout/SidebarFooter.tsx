// 新デザインサイドバーのフッター。手書き風タグライン + コピーライト。
// 元デザインの .sidebar-footer / .sidebar-tagline / .sidebar-copyright を再現。

function SidebarFooter() {
  return (
    // .sidebar-footer: padding:10px 8px 4px
    <div className="px-[8px] pt-[10px] pb-[4px]">
      {/* .sidebar-tagline: cursive 20px brand line-height:1.2 opacity:.85 */}
      <div
        className="text-brand text-[20px] leading-[1.2] opacity-85"
        style={{ fontFamily: "'Brush Script MT','Segoe Script', cursive" }}
      >
        Find your
        <br />
        next experience.
      </div>
      {/* .sidebar-copyright: margin-top:14px 11px muted */}
      <div className="text-muted mt-[14px] text-[11px]">
        {/* .brand: 800 brand-deep letter-spacing:1px block margin-bottom:2px */}
        <span className="text-brand-deep mb-[2px] block font-extrabold tracking-[1px]">
          POSSE PORT
        </span>
        © 2025 POSSE. All rights reserved.
      </div>
    </div>
  );
}

export default SidebarFooter;
