import type { Database } from "@/types/database";

export type GroupCategory = Database["public"]["Enums"]["group_category"];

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
