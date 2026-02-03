/**
 * flowEngine.js（正本）
 * 目的：マス到着 → キャラ出演（大中小）→ 音声 → SWOT → 次
 *
 * 前提：
 * - HTMLは触らない（追加禁止）
 * - このJSが読み込まれていれば動く
 */

import { STAGE_ENGINE } from "./stageEngine.js";
import { STAGE_RULE } from "./stageRule.js";
import { SWOT_ENGINE } from "./swotEngine.js";

/* ===============================
   内部ユーティリティ
   =============================== */

function ensureCharacterStageDom() {
  let el = document.getElementById("character-stage");
  if (el) return el;

  el = document.createElement("div");
  el.id = "character-stage";

  // 後方席でも見える“黒帯ステージ”（下40%）
  el.style.position = "fixed";
  el.style.left = "0";
  el.style.bottom = "0";
  el.style.width = "100vw";
  el.style.height = "40vh";
  el.style.zIndex = "99999";
  el.style.display = "none";
  el.style.pointerEvents = "none";
  el.style.background = "rgba(0,0,0,0.86)";
  el.style.color = "#fff";
  el.style.padding = "14px 18px";
  el.style.boxSizing = "border-box";
  el.style.fontFamily = 'system-ui,-apple-system,"Segoe UI",Meiryo,sans-serif';

  el.innerHTML = `
    <div id="stage-who" style="font-weight:900;font-size:72px;text-align:center;"></div>
    <div id="stage-say" style="margin-top:10px;font-size:40px;line-height:1.35;white-space:pre-wrap;text-align:center;"></div>
  `;

  document.body.appendChild(el);
  return el;
}

function setStageText(characterId, text) {
  const whoMap = {
    maetel: "司会 メーテル",
    rukawa: "ナビ ロータス",
    lotas_kun: "ロータスくん",
    lotas_girl: "ロータスガール"
  };

  const el = ensureCharacterStageDom();
  const who = el.querySelector("#stage-who");
  const say = el.querySelector("#stage-say");
  who.textContent = whoMap[characterId] || characterId;
  say.textContent = text || "";
}

/**
 * voiceEngine.js が存在する場合だけ speak() を呼ぶ
 * （無い／読込失敗でも研修進行を止めない）
 */
async function safeSpeak(characterId, text) {
  try {
    const mod = await import("./voiceEngine.js");
    if (typeof mod.speak === "function") {
      await mod.speak(characterId, text);
    }
  } catch (e) {
    // 音声エンジン未接続でも止めない
  }
}

function isImportantSquare(no) {
  return no === 13 || no === 25 || no === 31 || no === 36;
}

function pickStageType(squareNo, eventType) {
  // 大：重要マス or SWOT結果
  if (eventType === "swot_result") return "LARGE";
  if (isImportantSquare(squareNo)) return "LARGE";

  // 小：リアクション
  if (eventType === "reaction") return "SMALL";

  // 中：通常到着
  return "MEDIUM";
}

function showStage(characterId, text, stageType) {
  ensureCharacterStageDom();

  // stageRule の scale を使って縮尺
  const rule = STAGE_RULE[stageType];
  const el = document.getElementById("character-stage");
  el.style.display = "block";
  el.style.transform = `scale(${rule.scale})`;
  el.style.transformOrigin = "center bottom";

  // フォントサイズも段階で変える（後方席重視）
  const who = el.querySelector("#stage-who");
  const say = el.querySelector("#stage-say");

  if (stageType === "LARGE") {
    who.style.fontSize = "72px";
    say.style.fontSize = "40px";
  } else if (stageType === "MEDIUM") {
    who.style.fontSize = "48px";
    say.style.fontSize = "28px";
  } else {
    who.style.fontSize = "32px";
    say.style.fontSize = "20px";
  }

  setStageText(characterId, text);

  // stageEngine 側にも反映（裏で状態保持）
  try {
    STAGE_ENGINE.renderCharacter(characterId, stageType);
  } catch {}

  // 音声
  safeSpeak(characterId, text);

  // 自動で閉じる（テンポ維持）
  clearTimeout(showStage._t);
  showStage._t = setTimeout(() => {
    hideStage();
  }, 7000);
}

function hideStage() {
  const el = document.getElementById("character-stage");
  if (el) el.style.display = "none";
  try { STAGE_ENGINE.hide(); } catch {}
}

/* ===============================
   公開API（Fix7/FixCが呼ぶ唯一の入口）
   =============================== */

/**
 * マス到着の統合入口（Fix7/FixCから呼ぶ）
 *
 * @param {Object} payload
 *   - squareNo (number)
 *   - ledgerCell (object) {title, voice, ...}
 *   - ctx (object) {branch, block, staffCount, ...}
 *   - swot (object optional) {strengths, weaknesses, opportunities, threats}
 */
export async function onArriveSquare(payload) {
  const squareNo = Number(payload?.squareNo || 0);
  const ledgerCell = payload?.ledgerCell || {};
  const ctx = payload?.ctx || {};

  // キャラ決定（台帳が正本）
  const characterId = ledgerCell.voice || "maetel";

  // 到着テキスト
  const title = ledgerCell.title ? `「${ledgerCell.title}」` : `マス${squareNo}`;
  const opening = `${title} に到着。`;

  // 到着は中/大
  showStage(
    characterId,
    opening,
    pickStageType(squareNo, "arrive")
  );

  // SWOTが渡ってきたら、検索キーワードに変換して保持
  if (payload?.swot) {
    SWOT_ENGINE.setSWOT(payload.swot);
  }

  // 重要マスでは「最新検索」を開く（ブラウザ新規タブ）
  // ※ Functions連携版に置換予定（いまは正面突破として最短で最新情報を見せる）
  if (isImportantSquare(squareNo)) {
    try { SWOT_ENGINE.openWebSearch(); } catch {}
  }

  // SWOT要約ステージ（任意：swotがあるときだけ）
  if (payload?.swot) {
    const s = payload.swot;
    const summary =
      `強み：${(s.strengths||[])[0] || "—"}\n` +
      `弱み：${(s.weaknesses||[])[0] || "—"}\n` +
      `機会：${(s.opportunities||[])[0] || "—"}\n` +
      `脅威：${(s.threats||[])[0] || "—"}`;

    showStage(
      characterId,
      summary,
      pickStageType(squareNo, "swot_result")
    );
  }
}

/**
 * Fix7/FixC側が呼べない場合の保険としてグローバル公開
 * （HTML追加は不要。JSロード時に定義されるだけ）
 */
if (!window.LOTAS_onArriveSquare) {
  window.LOTAS_onArriveSquare = onArriveSquare;
}
