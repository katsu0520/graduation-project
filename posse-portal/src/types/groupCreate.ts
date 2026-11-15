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
