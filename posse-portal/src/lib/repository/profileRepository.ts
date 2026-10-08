import { supabase } from "@/lib/supabase/server";
import type { MemberCandidate } from "@/types/profile";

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
