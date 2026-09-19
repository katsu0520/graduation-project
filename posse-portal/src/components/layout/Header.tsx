import Image from "next/image";
type HeaderProps = {
  userName: string;
};

function Header() {
  return (
    <header className="text-md sticky top-0 z-50 flex h-15 items-center justify-end gap-3 bg-[#0071bc] py-1 pr-4 text-white">
      <div>佐藤 大介</div>
      <button
        type="button"
        className="flex items-center gap-2 rounded-md bg-white px-2 py-1 text-[#0071bc]"
      >
        ログアウト
        <Image src="/logout.jpg" alt="ログアウト画像" width={15} height={15} />
      </button>
    </header>
  );
}

export default Header;
