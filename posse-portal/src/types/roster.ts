export type RosterRole = "本部" | "サバリ" | "メンバー";

export type RosterMember = {
  id: string;
  name: string;
  email: string;
  posse: string;
  phase: string;
  role: RosterRole;
  term: string;
};

export type InvitedMember = {
  member: RosterMember;
  canEdit: boolean;
};
