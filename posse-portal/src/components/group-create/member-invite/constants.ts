import type { RosterRole } from "@/types/roster";

export const POSSE_OPTIONS = ["①", "②", "③"];
export const PHASE_OPTIONS = [
  "phase1",
  "phase2",
  "phase3",
  "phase4",
  "結束5,6",
  "結束7,8",
];
export const ROLE_OPTIONS: RosterRole[] = ["本部", "サバリ", "メンバー"];

export function roleTagClass(role: RosterRole): string {
  if (role === "本部") return "bg-[#fef3c7] text-[#92400e]";
  if (role === "サバリ") return "bg-[#e0f2fe] text-[#075985]";
  return "bg-[#f3f4f6] text-[#4b5563]";
}
