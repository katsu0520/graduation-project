import type { GroupCategory } from "@/types/group";

export type SenderRole = {
  id: number;
  name: string;
};

export type OutboxGroup = {
  id: number;
  name: string;
  hashtag: string;
  category: GroupCategory;
};

export type OutboxGroups = {
  honbu: OutboxGroup[];
  savariOrNoRole: OutboxGroup[];
};
