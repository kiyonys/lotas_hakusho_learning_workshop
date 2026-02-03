/**
 * LIVE FETCH STUB
 * 後で GDELT / Bing / Google CSE に差替える
 */
module.exports = async function fetchLive(query) {
  return [
    {
      title: `最新動向：${query}`,
      source: "速報",
      publishedAt: new Date().toISOString(),
      summary: "関連する最新の動きが確認されています。"
    }
  ];
};
