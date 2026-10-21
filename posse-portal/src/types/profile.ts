import type { Database } from "@/types/database";
export type Term = Database["public"]["Enums"]["term"];

export type PeriodOption = {
  periodNumber: number;
  term: Term;
};

export type ClassRoomOption = {
  id: number;
  name: string;
};

export type SignupOptions = {
  periods: PeriodOption[];
  classRooms: ClassRoomOption[];
};

export type SignupInput = {
  inviteCode: string;
  lastName: string;
  firstName: string;
  email: string;
  password: string;
  periodId: number;
  classRoomId: number;
};

export type CreateProfileInput = {
  id: string;
  name: string;
  periodId: number;
  classRoomId: number;
};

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
