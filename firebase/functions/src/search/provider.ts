/**
 * Search Provider Abstraction
 *
 * 目的：
 * ・SWOT からの検索要求を provider 単位に分離
 * ・検索エンジンの変更・追加に耐える構造
 *
 * 正本ルール：
 * ・検索ロジックはここから下に閉じ込める
 * ・上位（index.ts）は provider を意識しない
 */

export type SearchProvider =
  | "gdelt"
  | "google_cse";

export type SearchQuery = {
  q: string;           // 検索クエリ
  max?: number;        // 最大取得件数
  recencyDays?: number;// 何日前まで
};

export type SearchResult = {
  title: string;
  url: string;
  source?: string;
  snippet?: string;
  publishedAt?: string;
};

/**
 * 検索ディスパッチャ
 */
export async function search(
  provider: SearchProvider,
  query: SearchQuery
): Promise<SearchResult[]> {

  switch (provider) {

    case "google_cse": {
      const mod = await import("./google_cse.js");
      return await mod.googleCseSearch(query);
    }

    case "gdelt": {
      const mod = await import("./gdelt.js");
      return await mod.gdeltSearch(query);
    }

    default:
      throw new Error(`Unsupported search provider: ${provider}`);
  }
}
