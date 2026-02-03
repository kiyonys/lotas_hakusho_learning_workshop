const functions = require("firebase-functions");

const buildQuery = require("./query");
const render = require("./render");
// ※ 実検索は無料API or GDELT 等に差替え可能
const fetchLive = require("./live_fetch_stub");

exports.runSwot = functions.https.onRequest(async (req, res) => {
  try {
    const { squareNo, ledgerCell, ctx } = req.body;

    // 入力組立（フロントからは最小情報のみ）
    const input = {
      subjectA: { label: ctx?.branch || "自社" },
      factorB: { label: ledgerCell?.title || `マス${squareNo}` },
      outcomeC: { label: "経営成果" },
      subjectD: { label: ctx?.block ? `${ctx.block}平均` : "" }
    };

    // query
    const q = buildQuery(input);

    // live fetch（差替え前提）
    const results = await fetchLive(q.query);

    // render
    const rendered = render({
      query: q.query,
      meta: q.meta,
      results
    });

    res.json(rendered);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
