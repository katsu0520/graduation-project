// ログイン画面（L2）向けの認証ユーティリティ。
//
// 方針: このプロジェクトは現状バックエンド未接続（repository 層はすべてダミーを返す）のため、
// 元デザイン（login.html）を踏襲した localStorage ベースのクライアントサイド認証として実装する。
// Supabase 等の本接続時は、この関数群を差し替える前提。
//
// すべてブラウザ API（localStorage / crypto.subtle）に依存するため、
// SSR（サーバー側レンダリング）では動かないよう typeof window ガードを入れている。
// 呼び出しは必ずクライアントコンポーネント内（イベントハンドラや useEffect）から行うこと。

// localStorage のキー。元デザインと同じ名前を使う。
export const KEY_USERS = "posse-port:users";
export const KEY_SESSION = "posse-port:session";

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

// ログインセッションの型。
export type Session = {
  name: string;
  email: string;
  // ログイン時刻（epoch ms）。
  at: number;
  // 「ログイン状態を保持する」チェックの値。
  keep: boolean;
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

// デモ用アカウント（sato@example.com / posse2026）が無ければ投入する。
// 元デザインの ensureDemo を踏襲。新規登録で作ったアカウントは別途保存される想定。
export async function ensureDemoUser(): Promise<void> {
  const users = getUsers();
  if (users.some((u) => u.email === "sato@example.com")) return;
  users.push({
    name: "佐藤 大介",
    email: "sato@example.com",
    pwHash: await hashPassword("posse2026"),
    posse: "③",
    term: "4.0期生",
  });
  store.set(KEY_USERS, users);
}

// ログインを試みる。成功したらセッションを保存して true、失敗したら false を返す。
// email は呼び出し側で trim + toLowerCase 済みを想定。
export async function login(
  email: string,
  password: string,
  keep: boolean,
): Promise<boolean> {
  await ensureDemoUser();
  const hash = await hashPassword(password);
  const user = getUsers().find(
    (u) => u.email === email && u.pwHash === hash,
  );
  if (!user) return false;
  const session: Session = {
    name: user.name,
    email: user.email,
    at: Date.now(),
    keep,
  };
  store.set(KEY_SESSION, session);
  return true;
}

// 現在のセッションを取得（未ログインなら null）。
export function getSession(): Session | null {
  return store.get<Session | null>(KEY_SESSION, null);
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

  // 登録と同時にログイン状態にする（元デザイン踏襲。keep は未指定なので false）。
  const session: Session = {
    name: newUser.name,
    email: newUser.email,
    at: Date.now(),
    keep: false,
  };
  store.set(KEY_SESSION, session);

  return { ok: true };
}
