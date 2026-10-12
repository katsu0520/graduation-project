// lib/dummy/userData.ts
// Supabase の profiles / user_roles / class_rooms / periods シード（supabase/seeds）を写したダミー。
// 現在ユーザーのモデルは 熱中ターム POSSE③ 6.0期生のサバリ兼本部（user_id ...041）。
// 06_user_roles.sql で role1(サバリ)・role2(本部) を持つため、バッジは sabari / honbu。

import type { CurrentUser } from "@/types/user";

// グループ一覧ページのペルソナ: 熱中③ サバリ&本部（09_user_groups.sql の ...041）。
const PERSONA_USER_ID = "00000000-0000-0000-0000-000000000041";

export const currentUser: CurrentUser = {
  id: PERSONA_USER_ID, // ...041 熱中③ サバリ&本部
  name: "佐藤 大介",
  // サバリ兼本部（badge-sabari / badge-honbu）。
  badgeRoles: ["sabari", "honbu"],
  // 熱中ターム。
  term: "熱中ターム",
  // period_id 6 → "6.0期生"
  periodLabel: "6.0期生",
  // class_room_id 3 → "POSSE③"
  className: "POSSE③",
};
