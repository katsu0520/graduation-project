// 添付ファイル一覧カード（元HTML .attachment-card / .attachment-row）。
// お知らせ詳細・タスク詳細の両方から再利用する。
// 元HTML:
//   .attachment-card { background:var(--bg)=#F5FAFE; border:1px solid var(--border)=#E3EDF4; border-radius:10px;
//                      padding:12px 16px; display:flex; flex-direction:column; gap:8px; }
//   .attach-label    { font-weight:700; font-size:13px; color:var(--muted)=#718096; }
//   .attachment-row  { display:flex; align-items:center; gap:8px; }
//   .attachment-row a{ color:var(--brand)=#1683D8; font-weight:600; font-size:15px; text-decoration:underline; }
//   先頭に 16px のアイコン枠（.icon-slot.s-16: 16px / border-radius:4px）。
// ※ 型は types/attachment の Attachment を参照し、コンポーネント実装に型を依存させない。

import type { Attachment } from "@/types/attachment";

type AttachmentListProps = {
  attachments: Attachment[];
};

function AttachmentList({ attachments }: AttachmentListProps) {
  // 添付が無ければ何も描画しない（元HTML も attachments.length > 0 のときだけ出す）。
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="bg-page border-border flex flex-col gap-[8px] rounded-[10px] border px-[16px] py-[12px]">
      <span className="text-muted text-[13px] font-bold">添付ファイル</span>
      {attachments.map((attachment, index) => (
        <div key={index} className="flex items-center gap-[8px]">
          {/* 元HTML .icon-slot.s-16（16px / 角丸4px / 淡い水色プレースホルダ） */}
          <span className="bg-mist flex size-[16px] shrink-0 items-center justify-center overflow-hidden rounded-[4px]" />
          <a
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand text-[15px] font-semibold underline"
          >
            {attachment.name}
          </a>
        </div>
      ))}
    </div>
  );
}

export default AttachmentList;
