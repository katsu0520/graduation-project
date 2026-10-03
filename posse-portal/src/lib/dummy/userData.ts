// lib/dummy/userData.ts
// Supabase の profiles / user_roles / class_rooms / periods シード（supabase/seeds）を写したダミー。
// 現在ユーザーのモデルは 6期生で最も権限のある 鈴木 悠真（user_id ...004）。
// 夏ハッカソン運営ロールのみ所持 → ヘッダーのバッジ（sabari/honbu）には該当しないため badgeRoles は空。

import { currentUserId } from "@/lib/dummy/groupData";
import type { CurrentUser } from "@/types/user";

export const currentUser: CurrentUser = {
  id: currentUserId, // ...004 鈴木 悠真
  name: "鈴木 悠真",
  // 夏ハ運営バッジは出さない方針のため空。
  badgeRoles: [],
  // ヘッダーでは term は表示しない方針。
  term: null,
  // period_id 6 → "6.0期生"
  periodLabel: "6.0期生",
  // class_room_id 1 → "POSSE①"
  className: "POSSE①",
};
