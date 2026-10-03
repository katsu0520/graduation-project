// 現在ユーザーが所属する（＝サイドバーで見える）グループを取得する。
// 現状はダミーデータ（src/lib/dummy/groupData.ts）を参照。
// バックエンド接続時は、ここを Supabase クエリ（user_groups × groups）に差し替える。

import {
  currentUserId,
  groups,
  userGroups,
  groupColorMap,
  GROUP_ICON_DEFAULT_COLOR,
} from "@/lib/dummy/groupData";
import type { SidebarGroup } from "@/types/group";

export async function getMyGroups(): Promise<SidebarGroup[]> {
  // サイドバーに表示しないグループ ID。
  // 「POSSE全体へのお知らせ」(1) /「熱中タームへのお知らせ」(2) は非表示。
  // （シードのお知らせが参照しているためグループ自体は削除せず、表示だけ除外する）
  const hiddenGroupIds = [1, 2];

  // 現在ユーザーの所属（user_groups）に対応する group を解決する。
  const myGroupIds = userGroups
    .filter((ug) => ug.userId === currentUserId)
    .map((ug) => ug.groupId);

  return groups
    .filter(
      (g) =>
        myGroupIds.includes(g.id) &&
        !g.archived &&
        !hiddenGroupIds.includes(g.id),
    )
    .map((g) => ({
      id: g.id,
      name: g.name,
      // 色マップに無ければデフォルト色。
      color: groupColorMap[g.id] ?? GROUP_ICON_DEFAULT_COLOR,
    }));
}
