// グループ作成フォームの下書き（元HTML DRAFT_KEY / store）。
// ブラウザの localStorage に1件だけ保存する。サーバーには送らない。

import type { GroupCategory, GroupMemberInput } from "@/types/group";

const DRAFT_KEY = "posse-port:group-draft";

export type GroupCreateDraft = {
  name: string;
  hashtag: string;
  description: string;
  category: GroupCategory;
  // 容量を超えたときは画像を外して保存し直す。
  imageDataUrl: string | null;
  endsOn: string;
  folderId: number | null;
  members: GroupMemberInput[];
  noticeEnabled: boolean;
  noticeTitle: string;
  noticeBody: string;
  // 添付ファイルはファイルそのものを保存できないため、名前だけ残す（復元時は選び直してもらう）。
  fileNames: string[];
  taskEnabled: boolean;
  taskTitle: string;
  taskBody: string;
  taskDueAt: string;
  taskFormUrl: string;
  taskIsRequired: boolean;
  // 保存した日時（ISO 文字列）。
  savedAt: string;
};

export function loadGroupDraft(): GroupCreateDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<GroupCreateDraft>;
    // 形が崩れているものは使わない。
    if (typeof draft.savedAt !== "string" || typeof draft.name !== "string") {
      return null;
    }
    return draft as GroupCreateDraft;
  } catch {
    return null;
  }
}

// 保存できたら true。容量超過などで失敗したら false。
export function saveGroupDraft(draft: GroupCreateDraft): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearGroupDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // 使えない環境では何もしない。
  }
}

// 保存日時の表示（MM/DD HH:mm。元HTML draftStamp）。
export function draftStamp(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
