import type { GroupCategory } from "@/types/group";

export const GROUP_CREATER_ROLE_NAMES = ["サバリ", "本部"];
export const HONBU_ROLE_NAME = "本部";
export const SAVARI_ROLE_NAME = "サバリ";

export const NOTICE_ATTACHMENT_BUCKET = "notice-attachments";
export const NOTICE_ATTACHMENT_MAX_COUNT = 2;
export const NOTICE_ATTACHMENT_MAX_SIZE = 10 * 1024 * 1024;
export const NOTICE_ATTACHMENT_URL_EXPIRES_IN = 60 * 60;
export const NOTICE_ATTACHMENT_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
];

export const SIGNUP_DEFAULT_GROUP_CATEGORIES: GroupCategory[] = [
  "mu",
  "yokomoku_group",
  "harbors",
  "posse_group",
];

export const GROUP_CATEGORY_COLOR: Record<
  GroupCategory,
  { background: string; foreground: string }
> = {
  mu: { background: "#BFE7FA", foreground: "#0F5FA8" },
  yokomoku_group: { background: "#CDEFDD", foreground: "#1F7A56" },
  posse_group: { background: "#F4B7A5", foreground: "#A8452A" },
  harbors: { background: "#DEE4EB", foreground: "#5B6B7C" },
  savari_group: { background: "#DDD3FA", foreground: "#5F45B8" },
  temporary_headquarters_group: {
    background: "#F8CFE0",
    foreground: "#A8336A",
  },
  temporary_savari_group: { background: "#F8CFE0", foreground: "#A8336A" },
};

export const ARCHIVED_GROUP_COLOR = {
  background: "#E4ECF3",
  foreground: "#5B6B7C",
};

export const DM_HASHTAG_COLOR = {
  background: "#FFE6A8",
  foreground: "#8A6500",
};
