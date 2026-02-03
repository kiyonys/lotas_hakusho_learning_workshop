/**
 * Google Programmable Search (Custom Search JSON API)
 *
 * 公式ドキュメント：
 * https://developers.google.com/custom-search/v1/overview
 *
 * 特徴：
 * ・Google公式検索結果
 * ・信頼性の高い一次情報が取りやすい
 *
 * 注意：
 * ・APIキー必須
 * ・課金枠あり（研修では GDELT を主、補助的に使用）
 *
 * 必須環境変数（Firebase Functions）：
 * GOOGLE_CSE_API_KEY
 * GOOGLE_CSE_CX
 */

import fetch from "node-fetch";
import type { SearchQuery, SearchResult } from "./provider.js";

/**
 * Google CSE 検索
 */
export async function googleCseSearch(
  query: SearchQuery
): Promise<SearchResult[]> {

  const apiKey = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;

  if (!apiKey || !cx) {
    throw new Error("Missing GOOGLE_CSE_API_KEY or GOOGLE_CSE_CX");
  }

  const max = query.max ?? 5;

  const url = new URL("https://www.googleapis.com/customsearch/v1");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("cx", cx);
  url.searchParams.set("q", query.q);
  url.searchParams.set(
    "num",
    String(Math.min(10, Math.max(1, max)))
  );
  url.searchParams.set("lr", "lang_ja");

  // --- API 呼び出し ---
  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Google CSE erro
