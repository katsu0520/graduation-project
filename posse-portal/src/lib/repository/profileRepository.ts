import { supabase } from "@/lib/supabase/server";
import type { MemberCandidate } from "@/types/profile";
import {
  CURRENT_USER_ID,
  HONBU_ROLE_NAME,
  SAVARI_ROLE_NAME,
} from "@/lib/constants";
import type { HeaderProfile } from "@/types/profile";
import type { SenderRole } from "@/types/outbox";

export async function getHeaderProfile(): Promise<HeaderProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "name, period_id, periods(term), class_rooms(name), user_roles(roles(name))",
    )
    .eq("id", CURRENT_USER_ID)
    .single();

  if (error) throw error;

  return {
    name: data.name,
    roleNames: data.user_roles.map((userRole) => userRole.roles.name),
    term: data.periods.term,
    className: data.class_rooms.name,
    periodLabel: `${data.period_id.toFixed(1)}期生`,
  };
}

export async function getMemberCandidates(): Promise<MemberCandidate[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, period_id, class_rooms(name), user_roles(roles(name))")
    .eq("membership_status", "active")
    .order("period_id", { ascending: true });

  if (error) throw error;

  return data.map((profile) => ({
    id: profile.id,
    name: profile.name,
    periodId: profile.period_id,
    className: profile.class_rooms.name,
    roleNames: profile.user_roles.map((userRole) => userRole.roles.name),
  }));
}

export async function isAllUsersActive(userIds: string[]): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .in("id", userIds)
    .eq("membership_status", "active");

  if (error) throw error;

  return data.length === userIds.length;
}

export async function hasUserHonbuRole(): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles!inner(name)")
    .eq("user_id", CURRENT_USER_ID)
    .eq("roles.name", HONBU_ROLE_NAME);

  if (error) throw error;

  return data.length > 0;
}

export async function getUserRoleName(roleId: number): Promise<string | null> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles!inner(name)")
    .eq("user_id", CURRENT_USER_ID)
    .eq("role_id", roleId)
    .maybeSingle();

  if (error) throw error;

  return data?.roles.name ?? null;
}

export async function getSenderRoles(): Promise<SenderRole[]> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("roles!inner(id,name)")
    .eq("user_id", CURRENT_USER_ID)
    .in("roles.name", [HONBU_ROLE_NAME, SAVARI_ROLE_NAME]);

  if (error) throw error;

  return data.map((userRole) => userRole.roles);
}
