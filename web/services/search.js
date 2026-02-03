/**
 * Search Service (Frontend)
 *
 * 目的：
 * ・SWOT / スゴロク から Firebase Functions (/api/search) を呼ぶ
 * ・検索結果は Functions 側で Firestore に保存される
 *
 * 正本ルール：
 * ・フロントは外部検索APIを直接叩かない
 * ・検索ロジックは全てサーバ側（SSOT）
 */

/**
 * 最新情報検索（セッション固定）
 *
 * @param {Object} params
 * @param {string} params.sid          セッションID（必須）
 * @param {string} params.q            検索クエリ（必須）
 * @param {string} [params.provider]   "gdelt" | "google_cse"（省略時 gdelt）
 * @param {number} [params.max]         最大件数（省略時 5）
 * @param {number} [params.recencyDays] 何日前まで（省略時 14）
 *
 * @returns {Promise<{ok:boolean, runId:string, results:Array}>}
 */
export async function searchLatest({
  sid,
  q,
  provider = "gdelt",
  max = 5,
  recencyDays = 14
}) {
  if (!sid) throw new Error("searchLatest: missing sid");
  if (!q) throw new Error("searchLatest: missing q");

  const params = new URLSearchParams({
    sid,
    provider,
    q,
    max: String(max),
    recencyDays: String(recencyDays)
  });

  const res = await fetch(`/api/search?${params.toString()}`, {
    method: "GET"
  });

  if (!res.ok) {
    throw new Error(`searchLatest failed: ${res.status}`);
  }

  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || "searchLatest error");
  }

  return data;
}
