// グループ関連の型。Supabase の groups / user_groups テーブル（supabase/migrations）に対応。
// バックエンド接続前はダミーデータ（src/lib/dummy/groupData.ts）で代用する。

// public.groups テーブル
export type Group = {
  id: number;
  name: string;
  archived: boolean;
  folderId: number | null;
};

// public.user_groups テーブル（ユーザーとグループの所属関係）
export type UserGroup = {
  userId: string;
  groupId: number;
  // そのグループに投稿できる権限
  canPost: boolean;
};

// サイドバーのグループ一覧に表示する最小限の形
export type SidebarGroup = {
  id: number;
  name: string;
  // 丸アイコンの色。groups テーブルに色カラムが無いため、
  // 後から色マップ（src/lib/dummy/groupData.ts の groupColorMap）で割り当てる。
  // 未指定の場合は UI 側でデフォルト色を使う。
  color?: string;
};
