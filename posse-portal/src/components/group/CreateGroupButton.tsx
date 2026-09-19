type CreateGroupButtonProps = {
  onClick?: () => void;
};

function CreateGroupButton({ onClick }: CreateGroupButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0071bc] px-5 py-2.5 text-[14.5px] font-bold whitespace-nowrap text-white hover:bg-[#00558d]"
    >
      ＋ 新規作成
    </button>
  );
}

export default CreateGroupButton;
