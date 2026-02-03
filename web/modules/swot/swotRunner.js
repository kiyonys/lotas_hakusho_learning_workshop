/**
 * SWOT RUNNER R5
 *
 * 役割：
 * ・SWOT一連の流れを“正しい順番”で実行
 * ・engine → render → stage を必ず直列で通す
 *
 * 禁止：
 * ・UI側や盤面側から engine/render/stage をバラ呼びしない
 */

import { runSwotEngine } from "./engine.js";
import { renderSwot, buildCharacterLines, speakCharacters } from "./render.js";
import { showCharacter } from "../stage/stageController.js";

/**
 * SWOT 実行（単体／スゴロク共通）
 */
export async function runSwot({
  root,           // SWOT表示DOM
  stageRoot,      // ステージDOM
  assets,         // キャラ画像アセット
  voiceMap,       // Firestore voiceMaps
  input           // engine.js 用 input
}) {
  if (!root) throw new Error("runSwot: root missing");
  if (!stageRoot) throw new Error("runSwot: stageRoot missing");

  // ① SWOT判定（ロジック）
  const swotResult = runSwotEngine(input);

  // ② 画面描画
  renderSwot(root, swotResult);

  // ③ キャラ登場（1回）
  showCharacter({
    stageRoot,
    assets
  });

  // ④ キャラ台詞生成
  const lines = buildCharacterLines(swotResult);

  // ⑤ 音声発話（VOICEVOX）
  if (voiceMap) {
    await speakCharacters(lines, voiceMap);
  }

  return swotResult;
}
