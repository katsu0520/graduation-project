import type { Database } from "@/types/database";

export type MemberCandidate = {
  id: string;
  name: string;
  periodId: number;
  className: string;
  roleNames: string[];
};

export type HeaderProfile = {
  name: string;
  roleNames: string[];
  term: Database["public"]["Enums"]["term"] | null;
  className: string;
  periodLabel: string;
};
