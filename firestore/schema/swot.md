# SWOT schema (R5)

- swotAtoms (要因/結果/目線の原子)
- swotRules (合成ルール: A*B*C vs D*B*C)
- sessions/{sid}/swot_runs/{runId}
  - fetchedAt
  - queries[]
  - results[] (title/url/source/snippet/publishedAt)
  - outputParts (7パート生成結果を保存可)
