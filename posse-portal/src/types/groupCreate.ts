// グループ作成画面のフォーム入力値。
// 後続Issue（格納先・メンバー・お知らせ・入力チェック・下書き）でも同じ型を拡張して使う。

import type { GroupCategory } from "@/types/group";

// 基本情報カード（元HTML の g-name / g-tag / g-desc / form.color / form.image / g-to）。
export type GroupBasicInfo = {
  // グループの名前（最大40文字）。
  name: string;
  // ハッシュタグに表示する名前（最大15文字）。
  hashtag: string;
  // グループの説明（最大400文字）。
  description: string;
  // グループの色。グループ一覧・詳細・タグの色になる。
  category: GroupCategory;
  // グループ一覧に表示する画像（dataURL）。未設定は null。
  imageDataUrl: string | null;
  // アーカイブへ移動する日（YYYY-MM-DD）。
  endsOn: string;
};

// お知らせに付ける「やること」（元HTML の t-title / t-body / t-due / t-form / t-required）。
// 作成処理では CreateTaskInput（dueAt は ISO 文字列・空欄は null）に変換して使う。
export type GroupNoticeTask = {
  title: string;
  body: string;
  // 提出期限（input[type=datetime-local] の値。YYYY-MM-DDTHH:mm）。
  dueAt: string;
  formUrl: string;
  isRequired: boolean;
};

// グループ作成と同時に送るお知らせ（元HTML の notice-on / n-title / n-body / n-files / task-on）。
export type GroupNoticeDraft = {
  // お知らせを一緒に送るか。
  enabled: boolean;
  title: string;
  body: string;
  files: File[];
  // やることを付けるか。
  taskEnabled: boolean;
  task: GroupNoticeTask;
};

// 入力チェックの対象項目（元HTML の f-name / f-tag / … の id と同じ並び）。
export type GroupCreateFieldKey =
  | "name"
  | "tag"
  | "desc"
  | "to"
  | "folder"
  | "members"
  | "ntitle"
  | "nbody"
  | "ttitle"
  | "tbody"
  | "tdue";

// 項目ごとのエラーメッセージ。エラーの無い項目は持たない。
export type GroupCreateErrors = Partial<Record<GroupCreateFieldKey, string>>;
