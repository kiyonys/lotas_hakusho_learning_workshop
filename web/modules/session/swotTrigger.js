/**
 * SWOT TRIGGER R5
 *
 * 目的：
 * ・スゴロク進行のどのタイミングで SWOT を起動するかを固定
 * ・「途中で仕様がブレる」を防ぐ SSOT
 *
 * 入力（例）：
 * onArrive({squareNo, ledgerCell, ctx})
 *  ctx = { sid, block, branch, staffCount, lastScore, ... }
 */

export const TRIGGER_POLICY = {
  // ① どのマスで自動起動するか（最小の強制点）
  // ※ここは「後から増やす」のではなく、必要十分で固定
  autoSquares: [
    13, // 労務管理
    25, // M&A（フェーズ転換）
    31, // 事業承継
    36  // ゴール総括
  ],

  // ② 任意起動を許可するか
  allowManual: true,

  // ③ 自動起動の条件
  //  - 評価が✕・△が続いたら、途中でも起動して深掘り
  negativeStreakThreshold: 2
};

/**
 * 到着イベントから、SWOTを起動すべきか判定
 */
export function shouldTriggerSwot({ squareNo, ctx }) {
  // 自動起動マス
  if (TRIGGER_POLICY.autoSquares.includes(squareNo)) return true;

  // 連続ネガティブ（△/✕）が一定回数続く場合も起動
  const streak = ctx?.negativeStreak || 0;
  if (streak >= TRIGGER_POLICY.negativeStreakThreshold) return true;

  return false;
}

/**
 * スゴロク到達時に呼ぶ（スコア連動）
 * @param {*} param0
 */
export function updateNegativeStreak(ctx, scoreSymbol) {
  // scoreSymbol: "O" | "D" | "X"
  if (!ctx) ctx = {};
  if (!("negativeStreak" in ctx)) ctx.negativeStreak = 0;

  if (scoreSymbol === "D" || scoreSymbol === "X") {
    ctx.negativeStreak += 1;
  } else {
    ctx.negativeStreak = 0;
  }
  return ctx;
}

/**
 * ①②③④ を作る（スゴロク → SWOT への橋渡し）
 *
 * 重要ルール：
 * ・単体SWOT：①②③④は完全自由
 * ・スゴロク中SWOT：受付情報（ブロック/支部/規模）を①の初期値に使う
 * ・ただし単体SWOTを壊さない（UI側で自由変更できる）
 *
 * ① subjectA（主体）
 * ② factorB（要因）
 * ③ outcomeC（結果指標）
 * ④ subjectD（比較対象）
 */
export function buildSwotInputFromSugoroku({
  squareNo,
  ledgerCell,
  ctx
}) {
  // --- ① 主体A（受付情報を初期値としてセット） ---
  const subjectA = {
    label: ctx?.branch ? `${ctx.branch}` : "自社",
    block: ctx?.block || "",
    branch: ctx?.branch || "",
    staffCount: ctx?.staffCount || "",
    region: ctx?.branch || ctx?.block || "日本",
    industry: "自動車整備",
    baseScore: 0
  };

  // --- ② 要因B（台帳マス＝主軸要因） ---
  // ここは「マス＝要因」の正本。別の入力を混ぜない。
  const factorB = {
    id: ledgerCell?.firestoreKey || `sq${String(squareNo).padStart(2, "0")}`,
    label: ledgerCell?.title || `マス${squareNo}`,
    weight: 1
  };

  // --- ③ 結果C（最低限の初期値） ---
  // 本来はマス→主軸指標マッピングで決まるが、まずは固定セット
  // 後で Firestore（swotAtoms/Rules）で上書きできる設計
  const outcomeC = {
    id: "GROSS_PROFIT",
    label: "年間粗利（額・率）",
    weight: 1
  };

  // --- ④ 比較対象D（ここだけ途中で変えてもOK） ---
  // 受付の「所属ブロック平均」などを初期値にするが、UIで自由に変更可能
  const subjectD = {
    label: ctx?.block ? `${ctx.block}平均` : "全国平均",
    baseScore: 0
  };

  return { subjectA, factorB, outcomeC, subjectD };
}

/**
 * ④だけを差し替える（①を壊さない）
 * 例：大阪府支部で受付 → ④を東京都支部に変える 等
 */
export function replaceCompareTarget(input, newSubjectD) {
  return {
    ...input,
    subjectD: {
      ...(input.subjectD || {}),
      ...(newSubjectD || {})
    }
  };
}

/**
 * スゴロクの「到着」イベント統合ハンドラ（呼び出し側が使う）
 */
export function onArriveBuildSwot({
  squareNo,
  ledgerCell,
  ctx
}) {
  const trigger = shouldTriggerSwot({ squareNo, ctx });
  const input = buildSwotInputFromSugoroku({ squareNo, ledgerCell, ctx });
  return { trigger, input };
}

