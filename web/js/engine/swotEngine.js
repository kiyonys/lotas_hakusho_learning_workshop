/**
 * swotEngine.js（正本）
 * 目的：
 *  - SWOTデータを保持
 *  - 研修中に“最新情報”へ即ジャンプ（Web検索）
 *  - flowEngine から呼ばれても止まらない
 */

export const SWOT_ENGINE = (() => {
  let _swot = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  };

  /* ===============================
     内部ユーティリティ
     =============================== */

  function normalize(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter(Boolean).map(s => String(s).trim()).filter(Boolean);
  }

  function buildQuery() {
    // 最初の1要素を軸に“考えずに最新へ”
    const s = _swot.strengths[0] || "";
    const w = _swot.weaknesses[0] || "";
    const o = _swot.opportunities[0] || "";
    const t = _swot.threats[0] || "";

    // 日本語前提（研修仕様）
    const parts = [
      s && `強み ${s}`,
      w && `弱み ${w}`,
      o && `機会 ${o}`,
      t && `脅威 ${t}`,
      "最新 動向 事例"
    ].filter(Boolean);

    return parts.join(" ");
  }

  /* ===============================
     公開API
     =============================== */

  function setSWOT(swot) {
    if (!swot || typeof swot !== "object") return;

    _swot = {
      strengths: normalize(swot.strengths),
      weaknesses: normalize(swot.weaknesses),
      opportunities: normalize(swot.opportunities),
      threats: normalize(swot.threats)
    };
  }

  function getSWOT() {
    return JSON.parse(JSON.stringify(_swot));
  }

  /**
   * ブラウザで最新検索を開く
   * - API連携が無くても“今すぐ最新”を見せる正面突破
   */
  function openWebSearch() {
    const q = buildQuery();
    if (!q) return;

    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(q);

    window.open(url, "_blank", "noopener");
  }

  /**
   * 検索URLだけ欲しい場合（将来のFunctions/API用）
   */
  function getSearchUrl() {
    const q = buildQuery();
    if (!q) return "";
    return "https://www.google.com/search?q=" + encodeURIComponent(q);
  }

  return {
    setSWOT,
    getSWOT,
    openWebSearch,
    getSearchUrl
  };
})();
