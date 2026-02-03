/**
 * Firestore seed : voiceMaps
 */

const admin = require("firebase-admin");
const fs = require("fs");

admin.initializeApp({
  credential: admin.credential.applicationDefault()
});

const db = admin.firestore();
const data = JSON.parse(
  fs.readFileSync("./firestore/seed/voiceMaps.json", "utf8")
);

(async () => {
  for (const [id, val] of Object.entries(data)) {
    await db.collection("voiceMaps").doc(id).set(val, { merge: true });
    console.log("seeded:", id);
  }
  process.exit(0);
})();
