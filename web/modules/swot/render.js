/**
 * SWOT RENDER R5
 *
 * 役割：
 * ・engine.js の出力（7パート）を画面に描画
 * ・キャラ別の発話テキストを組み立てる
 *
 * 禁止：
 * ・計算ロジックを入れない
 * ・検索を呼ばない
 */

import { speakVoiceVox } from "../../assets/audio/voicevox.js";

/**
 * 画面レンダリングのメイン
 * @param {HTMLElement} root
 * @param {Object} swotResult engine.js の戻り値
 */
export function renderSwot(root, swotResult) {
  if (!root) throw new Error("renderSwot: root missing");
  if (!swotResult) throw new Error("renderSwot: swotResult missing");

  root.innerHTML = "";

  const { meta, parts } = swotResult;

  root.append(
    renderHeader(meta),
    renderContext(parts.P1_context),
    renderQuant(parts.P2_quant_diff),
    renderCross(parts.P3_swot_cross),
    renderReason(parts.P4_reason),
    renderActions(parts.P5_actions),
    renderRisks(parts.P6_risks),
    renderEvidence(parts.P7_evidence)
  );
}

/* ===============================
   セクション描画
   =============================== */

function renderHeader(meta) {
  const h = el("div", "swot-header");
  h.innerHTML = `
    <h2>マス ${meta.ledgerNo}：${meta.ledgerTitle}</h2>
    <div class="swot-type swot-${meta.swotType}">
      判定：${meta.swotType}
    </div>
  `;
  return h;
}

function renderContext(p) {
  return block("状況整理", `
    <p>${p.text}</p>
    <p>比較：${p.a} ↔ ${p.d}</p>
  `);
}

function renderQuant(p) {
  return block("定量差分", `
    <ul>
      <li>自社：${p.scoreA}</li>
      <li>比較対象：${p.scoreD}</li>
      <li>差分：${p.delta}（${p.summary}）</li>
    </ul>
  `);
}

function renderCross(p) {
  return block("SWOT解釈", `
    <p><strong>${p.swotType}</strong>：${p.explanation}</p>
    <p>${p.ledgerHint || ""}</p>
  `);
}

function renderReason(p) {
  return block("理由整理", `
    <p>要因：${p.factor}</p>
    <p>結果：${p.outcome}</p>
    <p>${p.reason}</p>
  `);
}

function renderActions(p) {
  const items = (p.actions || []).map(a => `<li>${a}</li>`).join("");
  return block("行動提案", `<ul>${items}</ul>`);
}

function renderRisks(p) {
  const items = (p.risks || []).map(r => `<li>${r}</li>`).join("");
  return block("リスク", `<ul>${items}</ul>`);
}

function renderEvidence(p) {
  const items = (p.items || [])
    .map(e =>
      `<li>
        <a href="${e.url}" target="_blank" rel="noopener">
          ${e.title}
        </a>
        <small> ${e.source || ""} ${e.publishedAt || ""}</small>
      </li>`
    )
    .join("");

  return block("外部根拠（最新情報）", `<ul>${items}</ul>`);
}

/* ===============================
   キャラ台詞生成 & 発話
   =============================== */

/**
 * キャラ別セリフ生成（音声直前）
 * @param {Object} swotResult
 */
export function buildCharacterLines(swotResult) {
  const { meta, parts } = swotResult;

  return {
    maetel: `マス${meta.ledgerNo}、${meta.ledgerTitle}やね。今は「${meta.swotType}」の局面やで。`,
    rukawa: `結論はシンプルだ。差分は${meta.delta}。対策は${parts.P5_actions.actions?.[0] || "優先順位の見直し"}。`,
    lotas_kun: `${parts.P3_swot_cross.explanation}。白書の観点と照らしても妥当です。`,
    lotas_girl: `ほな、この行動から始めよ！${parts.P5_actions.actions?.join("、") || ""}`
  };
}

/**
 * キャラ発話（VOICEVOX）
 * @param {Object} lines buildCharacterLines の戻り
 * @param {Object} voiceMap Firestore voiceMaps
 */
export async function speakCharacters(lines, voiceMap) {
  for (const [char, text] of Object.entries(lines)) {
    const cfg = voiceMap[char];
    if (!cfg) continue;

    await speakVoiceVox(text, cfg.speaker);
    await wait(cfg.delayMs || 700);
  }
}

/* ===============================
   ユーティリティ
   =============================== */

function block(title, html) {
  const d = el("section", "swot-block");
  d.innerHTML = `<h3>${title}</h3>${html}`;
  return d;
}

function el(tag, className) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

function wait(ms) {
  return new Promise(res => setTimeout(res, ms));
}
