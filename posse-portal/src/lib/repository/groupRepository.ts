import { supabase } from "@/lib/supabase/server";
import { CURRENT_USER_ID } from "@/lib/constants";

export async function getUserGroupIds(): Promise<number[]> {
  const { data, error } = await supabase
    .from("user_groups")
    .select("group_id")
    .eq("user_id", CURRENT_USER_ID);

  if (error) throw error;

  return data.map((userGroup) => userGroup.group_id);
}
