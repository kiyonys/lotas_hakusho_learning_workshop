/**
 * normalizeResults
 *
 * 目的：
 * ・検索エンジンごとにバラつく結果を正規化
 * ・URL重複を排除
 * ・空データ／無効データを除外
 *
 * 正本ルール：
 * ・ここで「研修に使えない情報」を必ず落とす
 * ・SWOT側では結果を信用して使える状態にする
 */

import type { SearchResult } from "./provider.js";

/**
 * 検索結果の正規化
 */
export function normalizeResults(
  results: SearchResult[]
): SearchResult[] {

  const seen = new Set<string>();
  const normalized: SearchResult[] = [];

  for (const r of results) {

    // URL が無いものは除外
    if (!r.url) continue;

    // 重複 URL を排除
    if (seen.has(r.url)) continue;
    seen.add(r.url);

    normalized.push({
      title: (r.title || "").trim(),
      url: r.url,
      source: r.source || "",
      snippet: (r.snippet || "").trim(),
      publishedAt: r.publishedAt || ""
    });
  }

  return normalized;
}
