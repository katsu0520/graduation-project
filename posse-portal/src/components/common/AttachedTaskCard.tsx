// お知らせに紐づくタスクカード（元HTML お知らせモーダル内 #modal-task-wrap の .task-card）。
// 元HTML:
//   .task-card            { background:#F5FAFE; border:1px solid #E3EDF4; border-radius:10px; padding:16px 18px; flex-col; gap:10px; }
//   .task-card-header     { display:flex; align-items:center; gap:8px; }
//   .task-card-header .task-label { font-weight:700; font-size:13px; color:#718096; inline-flex; gap:6px; }
//     先頭に 16px アイコン枠（.icon-slot.s-16）＋「添付タスク」
//   .task-card-name       { font-weight:700; font-size:17px; }
//   .task-card-row        { display:flex; align-items:center; gap:8px; font-size:14px; color:#6b7280; flex-wrap:wrap; }
//     「提出期限: {due}」＋ required-chip
//   .task-form-link       { color:#1683D8; font-weight:600; font-size:14px; underline; width:fit-content; } （formUrl があるときのみ）
//   .task-card-footer     { display:flex; justify-content:flex-end; }
//   .btn-goto-task        { background:#1683D8; border-radius:6px; padding:8px 18px; font-weight:700; font-size:14px; color:#fff; }
// ※ Notice／Task 型には依存せず、表示に必要な値だけを受け取る汎用カード。

import RequiredChip from "@/components/common/RequiredChip";

type AttachedTaskCardProps = {
  // タスク名（元HTML .task-card-name）。
  name: string;
  // 提出期限の表示文字列（元HTML「提出期限: {due}」の {due} 部分）。
  due: string;
  // 必須/任意（RequiredChip へ渡す）。
  required: boolean;
  // 提出フォーム URL。無ければリンクを出さない。
  formUrl?: string | null;
  // 「タスク一覧で見る」ボタン押下時のハンドラ。
  onGoToTask?: () => void;
};

function AttachedTaskCard({
  name,
  due,
  required,
  formUrl,
  onGoToTask,
}: AttachedTaskCardProps) {
  return (
    <div className="bg-page border-border flex flex-col gap-[10px] rounded-[10px] border px-[18px] py-[16px]">
      {/* ヘッダー: アイコン枠 + 「添付タスク」 */}
      <div className="flex items-center gap-[8px]">
        <span className="text-muted inline-flex items-center gap-[6px] text-[13px] font-bold">
          {/* 元HTML .icon-slot.s-16（16px / 角丸4px / 淡い水色プレースホルダ） */}
          <span className="bg-mist flex size-[16px] shrink-0 items-center justify-center overflow-hidden rounded-[4px]" />
          添付タスク
        </span>
      </div>

      {/* タスク名 */}
      <div className="text-[17px] font-bold">{name}</div>

      {/* 提出期限 + 必須/任意（元HTML color:#6b7280 / font-size:14px / gap:8px / flex-wrap） */}
      <div className="flex flex-wrap items-center gap-[8px] text-[14px] text-[#6b7280]">
        <span>提出期限: {due}</span>
        <RequiredChip required={required} />
      </div>

      {/* 提出フォームリンク（formUrl があるときのみ） */}
      {formUrl && (
        <a
          href={formUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand w-fit text-[14px] font-semibold underline"
        >
          提出フォームを開く →
        </a>
      )}

      {/* フッター: 右寄せの「タスク一覧で見る」ボタン */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onGoToTask}
          className="bg-brand rounded-[6px] px-[18px] py-[8px] text-[14px] font-bold text-white"
        >
          タスク一覧で見る
        </button>
      </div>
    </div>
  );
}

export default AttachedTaskCard;
