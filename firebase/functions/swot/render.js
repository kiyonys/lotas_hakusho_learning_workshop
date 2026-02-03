/**
 * SWOT REAL-WEB RENDER LAYER
 * 役割：
 * ・query 層で作られた検索結果を
 * ・研修で「そのまま読める文章」に整形する
 *
 * ※ 取得も評価もしない
 * ※ 表示・音声・盤面演出で使う「完成文」を作るだけ
 */

module.exports = function renderSwotResult({
  query,
  meta,
  results   // [{ title, source, publishedAt, summary }]
}) {

  // 検索結果が無い場合の保険
  if (!results || results.length === 0) {
    return {
      headline: "関連する最新情報は見つかりませんでした",
      body: "現時点では大きな変化は確認されていません。",
      meta
    };
  }

  // 一番新しい／信頼度が高いものを先頭採用
  const top = results[0];

  const headline =
    `【最新動向】${meta.factorB} × ${meta.outcomeC}`;

  const body = [
    `${meta.subjectA}に関連して、`,
    `${meta.factorB}が`,
    `${meta.outcomeC}に与える影響について、`,
    `${top.source}より次のような報告があります。`,
    "",
    `「${top.title}」`,
    "",
    top.summary || "",
    "",
    meta.subjectD
      ? `※ 比較対象（${meta.subjectD}）では異なる傾向が見られる可能性があります。`
      : ""
  ]
    .filter(Boolean)
    .join("\n");

  return {
    headline,
    body,
    source: {
      title: top.title,
      source: top.source,
      publishedAt: top.publishedAt || ""
    },
    meta
  };
};
