// ログイン実装までの仮ユーザー(加藤 大輝)
export const CURRENT_USER_ID = "00000000-0000-0000-0000-000000000001";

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

export const GROUP_CREATER_ROLE_NAMES = ["サバリ", "本部"];
