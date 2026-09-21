import { rosterData } from "@/lib/dummy/rosterData";
import type { RosterMember } from "@/types/roster";

export async function getRoster(): Promise<RosterMember[]> {
  return rosterData;
}
