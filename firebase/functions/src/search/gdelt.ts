/**
 * GDELT Search
 *
 * GDELT 2.1 Document API
 * https://www.gdeltproject.org/
 *
 * 特徴：
 * ・無料
 * ・世界中のニュースをほぼリアルタイム収集
 * ・業界動向／法改正／社会トレンドの裏取りに最適
 *
 * 用途：
 * ・SWOT（単体／スゴロク中）の「最新外部環境」根拠
 */

import fetch from "node-fetch";
import type { SearchQuery, SearchResult } from "./provider.js";

/**
 * GDELT ニュース検索
 */
export async function gdeltSearch(
  query: SearchQuery
): Promise<SearchResult[]> {

  const max = query.max ?? 5;

  const url = new URL("https://api.gdeltproject.org/api/v2/doc/doc");

  // 検索語
  url.searchParams.set("query", query.q);

  // ニュース記事一覧モード
  url.searchParams.set("mode", "ArtList");

  // JSON形式
  url.searchParams.set("format", "json");

  // 最大件数（GDELTは多めに返るため上限を絞る）
  url.searchParams.set(
    "maxrecords",
    String(Math.min(50, Math.max(1, max)))
  );

  // 直近◯日（省略時は制限なし）
  if (query.recencyDays) {
    url.searchParams.set("maxdays", String(query.recencyDays));
  }

  // --- API 呼び出し ---
  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`GDELT API error: ${res.status}`);
  }

  const data: any = await res.json();
  const articles = data.articles ?? [];

  // --- 正規化 ---
  return articles.slice(0, max).map((a: any) => ({
    title: a.title || "",
    url: a.url || "",
    source: a.source || a.sourceCountry || "",
    snippet: a.seendate || "",
    publishedAt: a.seendate || ""
  }));
}
