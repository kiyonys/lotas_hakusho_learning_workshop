/**
 * QUERY BUILDER R5
 *
 * 目的：
 * ・SWOT用の検索クエリを機械的に生成
 * ・人が考えない（＝研修でブレない）
 *
 * 構造：
 *   subject × factor × outcome × stakeholder
 *
 * 例：
 *   「大阪 自動車整備 求人 定着 離職 防止」
 */

/**
 * ステークホルダー定義（固定）
 */
export const STAKEHOLDERS = {
  customer: {
    label: "顧客",
    keywords: ["顧客満足", "品質", "クレーム", "信頼"]
  },
  employee: {
    label: "求職者",
    keywords: ["求人", "定着", "離職", "待遇"]
  },
  finance: {
    label: "金融機関",
    keywords: ["収益性", "資金繰り", "財務", "融資"]
  },
  government: {
    label: "行政",
    keywords: ["法令", "規制", "監督", "制度"]
  }
};

/**
 * 検索クエリ生成
 * @param {Object} params
 */
export function buildSearchQuery(params) {
  const {
    subject,        // { region, industry, scale }
    factorB,        // { label }
    outcomeC,       // { label }
    stakeholderKey  // "customer" | "employee" | "finance" | "government"
  } = params;

  const stakeholder = STAKEHOLDERS[stakeholderKey];
  if (!stakeholder) throw new Error("invalid stakeholder");

  const words = [
    subject.region,
    subject.industry,
    factorB.label,
    outcomeC.label,
    ...stakeholder.keywords
  ].filter(Boolean);

  return words.join(" ");
}

/**
 * 量産用（全ステークホルダー）
 */
export function buildQueriesForAllStakeholders(base) {
  return Object.keys(STAKEHOLDERS).map((key) => ({
    stakeholder: key,
    q: buildSearchQuery({ ...base, stakeholderKey: key })
  }));
}
