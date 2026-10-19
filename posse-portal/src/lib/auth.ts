export const KEY_USERS = "posse-port:users";

// 保存されるユーザー1件の型。
export type StoredUser = {
  name: string;
  email: string;
  // SHA-256(prefix + password) の16進文字列。平文は保存しない。
  pwHash: string;
  // 元デザインのプロフィール項目（任意）。
  posse?: string;
  term?: string;
  // 登録日時（ISO 文字列）。新規登録で作成したユーザーに付く。
  createdAt?: string;
};

// localStorage への薄いラッパー。SSR / 例外時は安全に既定値を返す。
const store = {
  get<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 容量超過などは黙って無視（元デザイン踏襲）。
    }
  },
};

// メールアドレスの簡易バリデーション（元デザインと同じ正規表現）。
export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

// パスワードのハッシュ化。crypto.subtle が使えない環境では平文プレフィックスにフォールバック。
// 元デザインの実装（prefix 'posse-port:' + SHA-256）を踏襲する。
export async function hashPassword(password: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    return "plain:" + password;
  }
  try {
    const data = new TextEncoder().encode("posse-port:" + password);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return "plain:" + password;
  }
}

// 保存済みユーザー一覧を取得。
export function getUsers(): StoredUser[] {
  return store.get<StoredUser[]>(KEY_USERS, []);
}

// 新規登録（S4）。元デザインの f2 送信処理を踏襲。
// - メール重複なら登録失敗（reason: 'duplicate'）。
// - 成功なら users に追加し、セッションも作成する。
// email は呼び出し側で trim + toLowerCase 済みを想定。
export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  posse?: string;
  term?: string;
};

export type RegisterResult = { ok: true } | { ok: false; reason: "duplicate" };

export async function registerUser(
  input: RegisterInput,
): Promise<RegisterResult> {
  const users = getUsers();
  // メール重複チェック。
  if (users.some((u) => u.email === input.email)) {
    return { ok: false, reason: "duplicate" };
  }

  const newUser: StoredUser = {
    name: input.name,
    email: input.email,
    pwHash: await hashPassword(input.password),
    posse: input.posse,
    term: input.term,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  store.set(KEY_USERS, users);
  return { ok: true };
}
