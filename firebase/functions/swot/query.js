/**
 * SWOT REAL-WEB QUERY LAYER
 * 役割：SWOTの入力条件を「検索クエリ文字列」に変換するだけ
 * ※ 取得・描画・評価は一切しない
 */

module.exports = function buildSwotQuery({
  subjectA,   // 自社・地域・業種
  factorB,    // 要因（マス・テーマ）
  outcomeC,   // 結果指標
  subjectD    // 比較対象
}) {
  // 安全側：未定義は空文字
  const a = subjectA?.label || "";
  const b = factorB?.label || "";
  const c = outcomeC?.label || "";
  const d = subjectD?.label || "";

  /**
   * 検索意図を明示したクエリ
   * → ニュース／統計／制度変更を拾いやすくする
   */
  const query = [
    a,
    b,
    c,
    d,
    "動向 OR ニュース OR 課題 OR 成功事例"
  ]
    .filter(Boolean)
    .join(" ");

  return {
    query,
    meta: {
      subjectA: a,
      factorB: b,
      outcomeC: c,
      subjectD: d
    }
  };
};
