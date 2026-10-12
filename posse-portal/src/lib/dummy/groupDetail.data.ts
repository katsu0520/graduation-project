// lib/dummy/groupDetail.data.ts
// グループ詳細画面（/group/detail?id=...）の表示用ダミーデータと型。
//
// 元HTML（グループ詳細のモック）の GROUP_DATA を写した暫定データ。
// バックエンド接続前の代用で、将来は repository（groups / user_groups / profiles / notices …）
// に差し替える想定。
//
// このファイルは Issue D1〜 の範囲で順次拡張する:
//   - グループの基本情報（名前・タグ・種別・色・サブタイトル・説明・人数・期間）… D1
//   - メンバーの最小情報（D2 のメンバー一覧）… D1/D2
//   - やること（tasks）… D3
//   - お知らせ（notices）… D4（コメントは D5 で表示・投稿を実装）

import type { Attachment } from "@/types/attachment";

// デモ用の「現在時刻」（元HTML const NOW = new Date(2026, 8, 7, 12, 0)）。
// やることの状態（提出済み/超過/本日/未提出）をこの時刻基準で算出し、モックと同じ見た目にする。
// 本番では new Date() に置き換える。
export const NOW = new Date(2026, 8, 7, 12, 0);

// グループの配色（元HTML COLOR）。カードやハッシュタグ・ヒーロー背景の色面に使う。
export type GroupColor = {
  // 文字色（濃いアクセント）。
  fg: string;
  // 背景の淡い色面（tint）。
  tint: string;
};

// グループに所属するメンバー 1 人（元HTML members[]）。
// D1 では memberCount の表示にのみ使うが、D2（メンバー一覧）でそのまま利用できる形にしておく。
export type GroupMember = {
  name: string;
  // 所属 POSSE（例: "③"）。
  posse: string;
  // 期生（例: "4.0期生"）。
  term: string;
  // そのグループに対する編集（投稿）権限があるか。
  canEdit?: boolean;
};

// やること 1 件（元HTML tasks[]）。お知らせに添付されたやること。
// 期限は ISO 文字列で持ち、状態算出は lib/taskStatus（getTaskListStatus / formatTaskDue）に委ねる。
export type GroupTask = {
  id: string;
  // 紐づくお知らせ ID（元HTML noticeId）。D4 で「お知らせを見る」移動に使う。
  noticeId: string;
  // やること名。
  name: string;
  // 提出期限（ISO 文字列 / JST）。
  dueAt: string;
  // 必須か。
  required: boolean;
  // 提出済みか（元HTML submitted。「提出済みにする」で true に）。
  submitted: boolean;
  // 発信者名（元HTML senderName）。
  senderName: string;
  // 本文。
  body: string;
  // 提出フォーム URL（無ければ空文字）。
  formLink: string;
};

// お知らせへのコメント（元HTML comments[] / replies[]）。D5 で表示・投稿を実装する。
// D4 ではデータとして保持し、未読バッジの「新着コメント」件数算出にのみ使う。
export type GroupComment = {
  id: string;
  // 投稿者名。
  name: string;
  // 投稿者のロール（サバリ等）。無い場合はロールバッジを出さない。
  role?: { role: string; cls: string };
  // 本文。
  text: string;
  // いいね数 / 自分がいいね済みか。
  likes: number;
  liked: boolean;
  // 返信（親コメントのみ持つ。返信には replies は無い）。
  replies: GroupComment[];
  // 確認済み（見た）か。未確認は「新着コメント」バッジに数える（D5 で確定）。
  seen?: boolean;
};

// お知らせ 1 件（元HTML notices[]）。行をクリックして開閉するアコーディオン。
export type GroupNotice = {
  id: string;
  // 題名。
  title: string;
  // 送信日時（ISO 文字列 / JST）。
  sentAt: string;
  // 既読か（開くと既読になる。元HTML read）。
  read: boolean;
  // 送信者名。
  senderName: string;
  // 本文（改行保持）。
  body: string;
  // 添付ファイル（共通 Attachment 型）。
  attachments: Attachment[];
  // 紐づくやること ID（あればチップ表示 + タスクカードを出す）。
  taskId?: string;
  // コメント（D5）。
  comments: GroupComment[];
};

// グループ詳細 1 件（元HTML GROUP_DATA[id]）。
export type GroupDetail = {
  // 表示名（例: "MU"）。
  name: string;
  // ハッシュタグ表示に使う名前（元HTML tag）。
  tag: string;
  // 種別ラベル（例: "定例グループ" / "臨時イベント"）。
  type: string;
  // 配色。
  color: GroupColor;
  // ヒーロー背景に敷く画像のパス（public 配下）。無ければ色面にフォールバック。
  img: string;
  // ヒーロー下に出すサブタイトル（例: "熱中ターム ③ ・ 定例グループ"）。
  subtitle: string;
  // 「グループについて」の説明文。
  desc: string;
  // 閲覧できる総人数（元HTML memberCount）。
  memberCount: number;
  // 活動・開催期間（"YYYY/MM/DD"）。
  from: string;
  to: string;
  // 登録済みのメンバー（D2 で全員分に展開する。D1 では人数表示が主）。
  members: GroupMember[];
  // やること（D3）。お知らせに添付されたやること。
  tasks: GroupTask[];
  // お知らせ（D4）。新しい順に並べる。
  notices: GroupNotice[];
};

// 配色（元HTML COLOR / 既存の groupList STYLE と色味をそろえる）。
const COLOR = {
  // MU（熱中系・水色）。
  mu: { fg: "#0F5FA8", tint: "#BFE7FA" } satisfies GroupColor,
  // 臨時サバリ系（アンバー）。
  tmpSabari: { fg: "#8A6500", tint: "#FFE6A8" } satisfies GroupColor,
};

// 送信者・コメント投稿者のロール（元HTML SABARI）。RoleBadge には role 文字列を渡す。
const SABARI = { role: "サバリ", cls: "role-sabari" };

// グループ詳細データ（id → 詳細）。元HTML の ?id=mu / ?id=event-dx に対応。
export const GROUP_DETAIL: Record<string, GroupDetail> = {
  // ===== MU（定例グループ） =====
  mu: {
    name: "MU",
    tag: "MU",
    type: "定例グループ",
    color: COLOR.mu,
    img: "/group/mu.jpg",
    subtitle: "熱中ターム ③ ・ 定例グループ",
    desc: "POSSE③ 熱中タームの定例ミーティング（MU）に関するグループです。毎週の活動内容・課題・Zoom情報などがここで共有されます。欠席連絡や質問は、各回のお知らせに紐づくスレッドで行ってください。",
    memberCount: 48,
    from: "2026/04/01",
    to: "2027/03/31",
    members: [
      { name: "佐藤大介", posse: "③", term: "4.0期生", canEdit: true },
      { name: "高橋陽子", posse: "③", term: "4.0期生", canEdit: true },
      { name: "田中美咲", posse: "③", term: "4.0期生" },
      { name: "鈴木一郎", posse: "③", term: "4.0期生" },
      { name: "伊藤健太", posse: "③", term: "4.0期生" },
      { name: "渡辺さくら", posse: "③", term: "4.0期生" },
    ],
    tasks: [
      {
        id: "t1",
        noticeId: "n3",
        name: "講演会感想フォーム",
        dueAt: "2026-09-07T23:59:00+09:00",
        required: true,
        submitted: false,
        senderName: "③4.0期生 佐藤大介",
        body: "先日の講演会について、感想フォームへのご回答をお願いします。次回以降の企画の参考にさせていただきます（所要時間は3分ほどです）。",
        formLink: "https://example.com/forms/003",
      },
      {
        id: "t2",
        noticeId: "n5",
        name: "チェックテスト事前アンケート",
        dueAt: "2026-09-10T23:59:00+09:00",
        required: true,
        submitted: false,
        senderName: "③4.0期生 佐藤大介",
        body: "第1回チェックテストの形式や所要時間に関するアンケートです。当日までにご回答ください。",
        formLink: "https://example.com/forms/005",
      },
    ],
    notices: [
      {
        id: "n5",
        title: "第5回MU",
        sentAt: "2026-09-07T10:00:00+09:00",
        read: false,
        senderName: "③4.0期生 佐藤大介",
        taskId: "t2",
        body: "【第5回MU】\n\n■日時\n2026年09月07日 19:30〜22:30\n\n■今回の内容\n第1回チェックテスト＆テックWS\n\n■参加URL\nhttps://example.com/meeting/005\n\n■補足\n当日のテックWS資料を添付しています。復習に活用してください。",
        attachments: [
          {
            name: "テックWS解説スライド.pdf",
            url: "https://example.com/materials/005",
          },
        ],
        comments: [
          {
            id: "c5",
            name: "③4.0期生 田中美咲",
            role: SABARI,
            text: "テストの範囲はこれまでの全部ですか？",
            likes: 2,
            liked: false,
            replies: [
              {
                id: "c5r1",
                name: "③4.0期生 佐藤大介",
                role: SABARI,
                text: "第1回〜第4回の内容が中心です！",
                likes: 1,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
      {
        id: "n4",
        title: "第4回MU",
        sentAt: "2026-08-31T17:45:00+09:00",
        read: true,
        senderName: "③4.0期生 佐藤大介",
        body: "【第4回MU】\n\n■今回の内容\n先輩LT・交流会\n\n■参加URL\nhttps://example.com/meeting/004\n\n■補足\n交流会は横もくごとに分かれます。事前に聞きたいことをまとめておくとスムーズです。",
        attachments: [],
        comments: [
          {
            id: "c4",
            name: "③4.0期生 渡辺さくら",
            role: SABARI,
            text: "先輩に質問できるの楽しみです😊",
            likes: 1,
            liked: false,
            replies: [
              {
                id: "c4r1",
                name: "③4.0期生 高橋陽子",
                role: SABARI,
                text: "質問リスト作っておきます！",
                likes: 0,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
      {
        id: "n3",
        title: "第3回MU",
        sentAt: "2026-08-24T17:40:00+09:00",
        read: true,
        senderName: "③4.0期生 佐藤大介",
        taskId: "t1",
        body: "【第3回MU】\n\n■今回の内容\n講演会（ゲスト登壇）\n\n■参加URL\nhttps://example.com/meeting/003\n\n■補足\n講演会後に感想フォームの提出をお願いします（添付のやることをご確認ください）。",
        attachments: [],
        comments: [
          {
            id: "c3",
            name: "③4.0期生 伊藤健太",
            role: SABARI,
            text: "ゲストの方はどんな分野の方ですか？",
            likes: 0,
            liked: false,
            replies: [],
          },
        ],
      },
      {
        id: "n2",
        title: "第2回MU",
        sentAt: "2026-08-17T17:40:00+09:00",
        read: true,
        senderName: "③4.0期生 佐藤大介",
        body: "【第2回MU】\n\n■今回の内容\n行動指針のワークショップ\n\n■参加URL\nhttps://example.com/meeting/002\n\n■補足\nワークショップで使用するワークシートを添付しています。当日までに目を通しておいてください。",
        attachments: [
          {
            name: "行動指針ワークシート.pdf",
            url: "https://example.com/materials/002",
          },
        ],
        comments: [
          {
            id: "c2",
            name: "③4.0期生 鈴木一郎",
            role: SABARI,
            text: "ワークシート事前に記入していきますね！",
            likes: 1,
            liked: false,
            replies: [],
          },
        ],
      },
      {
        id: "n1",
        title: "第1回MU",
        sentAt: "2026-08-10T17:30:00+09:00",
        read: true,
        senderName: "③4.0期生 佐藤大介",
        body: "【第1回MU】\n\n■今回の内容\nキックオフ\n\n■参加URL\nhttps://example.com/meeting/001\n\n■補足\nキックオフのイントロスライドを添付しています。当日の流れを確認しておいてください。",
        attachments: [
          {
            name: "MU講義イントロスライド.pdf",
            url: "https://example.com/materials/001",
          },
        ],
        comments: [
          {
            id: "c1",
            name: "③4.0期生 高橋陽子",
            role: SABARI,
            text: "よろしくお願いします！楽しみです😊",
            likes: 1,
            liked: false,
            replies: [
              {
                id: "c1r1",
                name: "③4.0期生 佐藤大介",
                role: SABARI,
                text: "こちらこそ！チーム紹介の準備しておいてください🙌",
                likes: 0,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
    ],
  },

  // ===== 夏のDX（臨時イベント） =====
  "event-dx": {
    name: "夏のDX",
    tag: "夏のDX",
    type: "臨時イベント",
    color: COLOR.tmpSabari,
    img: "/group/dx.jpg",
    subtitle: "臨時イベント ・ サバリ系",
    desc: "夏季に開催される臨時イベント「夏のDX」の運営用グループです。参加登録、集金、当日の案内など、イベントに関する連絡はすべてここで行われます。イベント終了後はアーカイブに移動します。",
    memberCount: 18,
    from: "2026/08/10",
    to: "2026/10/15",
    members: [
      { name: "山田花子", posse: "③", term: "4.0期生", canEdit: true },
      { name: "佐藤大介", posse: "③", term: "4.0期生" },
      { name: "高橋陽子", posse: "③", term: "4.0期生" },
      { name: "中村優", posse: "②", term: "3.5期生" },
      { name: "小林綾", posse: "②", term: "3.5期生" },
      { name: "石川舞", posse: "①", term: "3.0期生" },
    ],
    tasks: [
      {
        id: "t1",
        noticeId: "n1",
        name: "夏のDX集金の支払い",
        dueAt: "2026-09-10T23:59:00+09:00",
        required: true,
        submitted: false,
        senderName: "③4.0期生 山田花子（カルチャー局）",
        body: "PayPayにて指定の送金先（@Kokono）へ702円をお支払いください。既にお支払い済みの方は、差額の276円をお支払いください。",
        formLink: "",
      },
      {
        id: "t2",
        noticeId: "n3",
        name: "夏のDX参加登録フォーム",
        dueAt: "2026-08-18T23:59:00+09:00",
        required: true,
        submitted: true,
        senderName: "③4.0期生 山田花子（カルチャー局）",
        body: "夏のDX本番への参加可否を、期限までにフォームからご回答ください。",
        formLink: "https://forms.gle/natsudera-example",
      },
    ],
    notices: [
      {
        id: "n1",
        title: "【夏のDX集金のお知らせ】",
        sentAt: "2026-08-28T22:30:00+09:00",
        read: false,
        senderName: "③4.0期生 山田花子（カルチャー局）",
        taskId: "t1",
        body: "@All\n\n夜分遅くに失礼します\n\nカルチャー局からです‼️\n集金に関して連絡があります！\n\n◾️支払い対象者：夏のDX参加者\n◾️支払い方法：PayPay（@Kokono へ送金）\n◾️支払い額：702円\n\n支払い金額に訂正があります！\nMUで告知→426円 ⚠️訂正後→702円\n※既に支払い済みの方は差額の276円を追加でお支払いください💦",
        attachments: [
          { name: "夏のDX参加費　支払いガイド.pdf", url: "#" },
        ],
        comments: [
          {
            id: "c1",
            name: "③4.0期生 中村優",
            text: "訂正後の702円で認識しました。追加分の276円もお支払いしますね🙏",
            likes: 4,
            liked: false,
            replies: [
              {
                id: "c1r1",
                name: "③4.0期生 山田花子（カルチャー局）",
                role: SABARI,
                text: "ありがとうございます！助かります🙇‍♀️",
                likes: 2,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
      {
        id: "n2",
        title: "夏のDX開催前日のご案内",
        sentAt: "2026-08-20T18:00:00+09:00",
        read: true,
        senderName: "③4.0期生 山田花子（カルチャー局）",
        body: "明日はいよいよ夏のDX本番です！\n\n◾️集合時間：17:30\n◾️集合場所：〇〇駅 南口改札前\n◾️持ち物：飲み物、着替え、参加費（現地精算の方のみ）\n\n忘れ物がないよう、前日のうちに準備をお願いします。",
        attachments: [],
        comments: [
          {
            id: "c2",
            name: "③4.0期生 小林綾",
            text: "雨天中止になる可能性もありますか？",
            likes: 0,
            liked: false,
            replies: [
              {
                id: "c2r1",
                name: "③4.0期生 山田花子（カルチャー局）",
                role: SABARI,
                text: "荒天でない限りは決行予定です。中止の場合は当日朝までにご連絡します。",
                likes: 1,
                liked: false,
                replies: [],
              },
            ],
          },
        ],
      },
      {
        id: "n3",
        title: "夏のDX参加者募集の締め切りについて",
        sentAt: "2026-08-15T12:00:00+09:00",
        read: true,
        senderName: "③4.0期生 山田花子（カルチャー局）",
        taskId: "t2",
        body: "夏のDXの参加者募集は今週末で締め切ります。まだ参加登録フォームにご回答いただいていない方は、期限までに必ずご回答ください。\n\n参加希望の方が定員を超えた場合は抽選となる可能性があります。",
        attachments: [],
        comments: [],
      },
    ],
  },
};

// コメントの投稿者（現在ユーザー）。投稿・返信で使う（元HTML CURRENT_USER）。
export const CURRENT_USER = {
  name: "③4.0期生 佐藤大介",
  role: SABARI,
};

// コメントの「確認済み（seen）」初期値を決める（元HTML の初期化ロジック相当）。
//   既読お知らせのコメントは確認済み、未読お知らせのコメントは未確認（新着バッジに数える）。
//   デモ用に、MU 第4回（n4）の返信を 1 件だけ未確認にしておく。
Object.values(GROUP_DETAIL).forEach((group) => {
  group.notices.forEach((notice) => {
    notice.comments.forEach((comment) => {
      [comment, ...comment.replies].forEach((c) => {
        if (c.seen === undefined) c.seen = notice.read;
      });
    });
  });
});
{
  const demoReply = GROUP_DETAIL.mu?.notices
    .find((n) => n.id === "n4")
    ?.comments[0]?.replies[0];
  if (demoReply) demoReply.seen = false;
}

// id から詳細を取得する（未定義なら undefined）。ルート/コンポーネントで not-found 判定に使う。
export function getGroupDetail(id: string | undefined): GroupDetail | undefined {
  if (!id) return undefined;
  return GROUP_DETAIL[id];
}

// --- お知らせの日時表示（デモ用の NOW 基準。元HTML formatSent / formatFull） ---
const pad = (n: number) => String(n).padStart(2, "0");
const dayStart = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

// 受信日時: 今日HH:MM / 昨日HH:MM / MM/DD HH:MM（元HTML formatSent）。
export function formatNoticeSent(iso: string): string {
  const d = new Date(iso);
  const days = Math.round(
    (dayStart(NOW).getTime() - dayStart(d).getTime()) / 86400000,
  );
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (days === 0) return `今日 ${hm}`;
  if (days === 1) return `昨日 ${hm}`;
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${hm}`;
}

// 送信日時（詳細内）: YYYY/MM/DD HH:MM（元HTML formatFull）。
export function formatNoticeFull(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// お知らせの「新着（未確認）コメント」件数（元HTML unseenCount）。
// 親コメント + 返信を平らにして seen=false を数える。
export function unseenCommentCount(notice: GroupNotice): number {
  const all = notice.comments.flatMap((c) => [c, ...c.replies]);
  return all.filter((x) => x.seen === false).length;
}

// お知らせのコメント総数（親 + 返信。元HTML allComments().length）。
export function commentTotalCount(notice: GroupNotice): number {
  return notice.comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);
}

// 新規コメント/返信の ID 採番（元HTML commentSeq）。クライアント側の一意性確保用。
let commentSeq = 1000;
export function nextCommentId(): string {
  commentSeq += 1;
  return `c${commentSeq}`;
}

// メンバー一覧の表示用に、登録済みメンバーへダミー名を足して memberCount 人分そろえる
// （元HTML fullMembers()）。本番では実データを全員分渡すので、この関数は不要になる。
const DUMMY_FAMILY = [
  "青木", "井上", "上田", "遠藤", "大野", "岡田", "加藤", "川口", "木村", "熊谷",
  "近藤", "斎藤", "清水", "杉山", "関", "竹内", "千葉", "堤", "内藤", "西村",
  "野口", "橋本", "原田", "藤井", "松本", "三浦", "宮崎", "村上", "森田", "安田",
  "山口", "横山", "吉田", "和田",
];
const DUMMY_GIVEN = [
  "翔", "結衣", "蓮", "葵", "陸", "美月", "大和", "紬", "悠斗", "凛",
  "颯", "莉子", "樹", "琴音", "拓海", "彩", "駿", "千尋", "航", "愛",
];
const DUMMY_POSSE = ["①", "②", "③"];
const DUMMY_TERM = ["3.0期生", "3.5期生", "4.0期生"];

export function fullMembers(group: GroupDetail): GroupMember[] {
  const out = group.members.slice();
  for (let i = 0; out.length < group.memberCount; i++) {
    out.push({
      name:
        DUMMY_FAMILY[(i * 7) % DUMMY_FAMILY.length] +
        DUMMY_GIVEN[(i * 3) % DUMMY_GIVEN.length],
      posse: DUMMY_POSSE[i % DUMMY_POSSE.length],
      term: DUMMY_TERM[i % DUMMY_TERM.length],
    });
  }
  return out;
}
