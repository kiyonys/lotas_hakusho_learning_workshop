/**
 * SWOT ENGINE R5
 *
 * 正本定義：
 * A = 主体（自社・支部・規模など）
 * B = 要因（台帳：36マス / fix10.2）
 * C = 結果指標（定量・定性）
 * D = 比較対象（他社・業界・平均）
 *
 * 判定ロジック：
 *   A × B × C  VS  D × B × C
 *
 * 出力：
 *   SWOT 7パート構造（後段 render.js で表示）
 */

/**
 * メインエントリ
 * @param {Object} input
 * @returns {Object} swotResult
 */
export function runSwotEngine(input) {
  const {
    subjectA,      // 自社条件
    subjectD,      // 比較対象
    factorB,       // 要因（台帳）
    outcomeC,      // 結果指標
    ledgerCell,    // fix10.2 台帳1マス
    webEvidence    // Web検索結果（配列）
  } = input;

  // --- 前提チェック ---
  if (!ledgerCell) throw new Error("ledgerCell missing");
  if (!factorB || !outcomeC) throw new Error("B or C missing");

  // --- 内部スコア算出 ---
  const scoreA = calcScore(subjectA, factorB, outcomeC, ledgerCell);
  const scoreD = calcScore(subjectD, factorB, outcomeC, ledgerCell);

  // --- 差分 ---
  const delta = scoreA - scoreD;

  // --- SWOT分類 ---
  const swotType = classifySwot(delta, ledgerCell);

  // --- 出力パーツ生成 ---
  return {
    meta: {
      ledgerNo: ledgerCell.no,
      ledgerTitle: ledgerCell.title,
      swotType,
      delta
    },
    parts: {
      P1_context: buildContext(subjectA, subjectD, ledgerCell),
      P2_quant_diff: buildQuantDiff(scoreA, scoreD, delta),
      P3_swot_cross: buildSwotCross(swotType, ledgerCell),
      P4_reason: buildReason(factorB, outcomeC, ledgerCell),
      P5_actions: buildActions(swotType, ledgerCell),
      P6_risks: buildRisks(swotType, ledgerCell),
      P7_evidence: buildEvidence(webEvidence)
    }
  };
}

/* ===============================
   内部関数群
   =============================== */

/**
 * スコア計算（単純化せず、後で重み付け可能）
 */
function calcScore(subject, factorB, outcomeC, ledgerCell) {
  if (!subject) return 0;

  let score = 0;

  // 主体スコア
  score += subject.baseScore || 0;

  // 要因適合
  score += factorB.weight || 0;

  // 結果影響
  score += outcomeC.weight || 0;

  // 台帳補正
  score += ledgerCell.bias || 0;

  return score;
}

/**
 * SWOT分類
 */
function classifySwot(delta, ledgerCell) {
  if (delta >= 2) return "S";        // 強み
  if (delta >= 0) return "O";        // 機会
  if (delta >= -2) return "W";       // 弱み
  return "T";                        // 脅威
}
/* ===============================
   7パート生成ロジック
   =============================== */

/**
 * P1：状況整理（コンテキスト）
 */
function buildContext(subjectA, subjectD, ledgerCell) {
  return {
    text: `テーマ「${ledgerCell.title}」について、自社と比較対象を同一条件で整理します。`,
    a: subjectA?.label || "自社",
    d: subjectD?.label || "比較対象"
  };
}

/**
 * P2：定量差分
 */
function buildQuantDiff(scoreA, scoreD, delta) {
  return {
    scoreA,
    scoreD,
    delta,
    summary:
      delta > 0
        ? "自社が優位"
        : delta < 0
        ? "比較対象が優位"
        : "同水準"
  };
}

/**
 * P3：SWOTクロス
 */
function buildSwotCross(swotType, ledgerCell) {
  return {
    swotType,
    ledgerHint: ledgerCell.hint || "",
    explanation: {
      S: "既に優位性があり、伸ばす局面",
      O: "環境変化を活かせば優位に転じる",
      W: "内部改善が急務",
      T: "外部リスクへの備えが必要"
    }[swotType]
  };
}

/**
 * P4：理由整理
 */
function buildReason(factorB, outcomeC, ledgerCell) {
  return {
    factor: factorB.label || "",
    outcome: outcomeC.label || "",
    reason: `要因「${factorB.label}」が結果「${outcomeC.label}」に与える影響を、台帳「${ledgerCell.title}」の観点で整理。`
  };
}

/**
 * P5：行動提案
 */
function buildActions(swotType, ledgerCell) {
  const base = ledgerCell.actions || [];
  return {
    swotType,
    actions:
      base.length > 0
        ? base
        : [
            swotType === "S" && "強みを標準化・横展開する",
            swotType === "O" && "機会を試験導入で検証する",
            swotType === "W" && "優先順位を付けて改善する",
            swotType === "T" && "最悪シナリオを想定し備える"
          ].filter(Boolean)
  };
}

/**
 * P6：リスク整理
 */
function buildRisks(swotType, ledgerCell) {
  return {
    swotType,
    risks:
      ledgerCell.risks && ledgerCell.risks.length
        ? ledgerCell.risks
        : [
            swotType === "S" && "過信による油断",
            swotType === "O" && "見込み違い",
            swotType === "W" && "改善遅延",
            swotType === "T" && "外部環境の急変"
          ].filter(Boolean)
  };
}

/**
 * P7：外部根拠（Web検索）
 */
function buildEvidence(webEvidence) {
  if (!Array.isArray(webEvidence)) {
    return { items: [] };
  }

  return {
    items: webEvidence.map((e) => ({
      title: e.title,
      url: e.url,
      source: e.source,
      publishedAt: e.publishedAt
    }))
  };
}

