// 添付ファイルカード（お知らせ・タスクなどで共通利用）。
// 添付が1件以上あるときのみ表示する。
import type { Attachment } from "@/components/common/types";

export function AttachmentCard({ attachments }: { attachments: Attachment[] }) {
    if (!attachments || attachments.length === 0) return null;

    return (
        <div className="flex flex-col gap-2 rounded-[10px] border border-gray-200 bg-[#f7f9fa] px-4 py-3">
            <span className="text-[13px] font-bold text-gray-400">添付ファイル</span>
            {attachments.map((a, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span className="shrink-0 text-base">📎</span>
                    <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[15px] font-semibold text-[#0071bc] underline"
                    >
                        {a.name}
                    </a>
                </div>
            ))}
        </div>
    );
}

export default AttachmentCard;
