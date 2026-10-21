// 新規登録のステップインジケーター（元デザインの .steps を再現）。
// 3段階: 1 招待コード / 2 情報の入力 / 3 完了。
// current（1〜3）を受け取り、各ステップを「完了(done)」「現在(on)」「未到達」で塗り分ける。
// 完了済みステップは番号の代わりにチェックマークを表示し、ステップ間はバーでつなぐ。
// モバイルファースト: スマホ（基底）では現在ステップのラベルだけ表示して横幅の破綻を防ぎ、
// sm: 以上では全ステップのラベルを表示する。

type Step = {
  no: 1 | 2 | 3;
  label: string;
};

const STEPS: Step[] = [
  { no: 1, label: "招待コード" },
  { no: 2, label: "情報の入力" },
  { no: 3, label: "完了" },
];

type SignupStepsProps = {
  // 現在のステップ（1〜3）。
  current: 1 | 2 | 3;
};

function SignupSteps({ current }: SignupStepsProps) {
  return (
    <div
      className="text-muted flex items-center gap-[10px] text-[13px] font-bold sm:gap-[8px] sm:text-[12.5px] sm:font-extrabold"
      aria-label="登録の進み具合"
    >
      {STEPS.map((step, index) => {
        const isDone = step.no < current;
        const isOn = step.no === current;
        return (
          // Fragment ごとにステップ＋（最後以外は）接続バーを描画。
          <div
            key={step.no}
            className="flex flex-1 items-center gap-[10px] sm:gap-[8px]"
          >
            <span
              className={`flex items-center gap-[7px] whitespace-nowrap ${
                isOn ? "text-brand" : ""
              }`}
            >
              {/* 番号の丸。done は水色、on は brand 塗り、未到達は mist。 */}
              <span
                className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-full text-[12px] sm:h-[22px] sm:w-[22px] ${
                  isDone
                    ? "bg-sky text-brand"
                    : isOn
                      ? "bg-brand text-white"
                      : "bg-mist text-muted"
                }`}
                aria-hidden="true"
              >
                {isDone ? "✓" : step.no}
              </span>
              {/* ラベル。スマホ（基底）では現在ステップのみ表示。sm: 以上は全ステップ表示。 */}
              <span className={isOn ? "inline" : "hidden sm:inline"}>
                {step.label}
              </span>
            </span>
            {/* 最後のステップ以外は接続バーを置く。 */}
            {index < STEPS.length - 1 && (
              <span
                className="bg-border h-[2px] min-w-[32px] flex-1 rounded-[1px] sm:min-w-[12px]"
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default SignupSteps;
