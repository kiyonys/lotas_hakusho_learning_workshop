/**
 * Firebase Functions
 * /api/search
 *
 * 目的：
 * ・SWOT（単体／スゴロク中）からリアルWeb検索を実行
 * ・検索結果をセッション単位で Firestore に保存
 * ・研修中は同一結果を参照（再現性確保）
 *
 * 正本ルール：
 * ・ブラウザから直接外部APIは叩かない
 * ・APIキーは Functions の環境変数のみ
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { search as doSearch } from "./search/provider.js";
import { normalizeResults } from "./search/normalize.js";

admin.initializeApp();
const db = admin.firestore();

/**
 * GET /api/search
 * query:
 *  sid          : セッションID（必須）
 *  provider     : "gdelt" | "google_cse"（省略時 gdelt）
 *  q            : 検索クエリ（必須）
 *  max          : 最大件数（省略時 5）
 *  recencyDays  : 何日前まで（省略時 14）
 */
export const api = functions.https.onRequest(async (req, res) => {
  // --- CORS ---
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.status(204).send("");
  }

  try {
    const body: any = req.method === "POST" ? req.body : req.query;

    const sid = String(body.sid || "");
    const provider = String(body.provider || "gdelt");
    const q = String(body.q || "");
    const max = body.max ? Number(body.max) : 5;
    const recencyDays = body.recencyDays ? Number(body.recencyDays) : 14;

    // --- 必須チェック ---
    if (!sid) {
      return res.status(400).json({ ok: false, error: "missing sid" });
    }
    if (!q) {
      return res.status(400).json({ ok: false, error: "missing q" });
    }

    // --- 検索実行 ---
    const rawResults = await doSearch(provider as any, {
      q,
      max,
      recencyDays
    });

    const results = normalizeResults(rawResults);

    // --- Firestore に保存（SSOT） ---
    const runRef = db
      .collection("sessions")
      .doc(sid)
      .collection("swot_runs")
      .doc();

    await runRef.set({
      sid,
      provider,
      query: q,
      max,
      recencyDays,
      fetchedAt: admin.firestore.FieldValue.serverTimestamp(),
      results
    });

    // --- レスポンス ---
    return res.json({
      ok: true,
      runId: runRef.id,
      results
    });

  } catch (err: any) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      error: String(err?.message || err)
    });
  }
});
