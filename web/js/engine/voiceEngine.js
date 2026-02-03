import { getFirestore, doc, getDoc } from "firebase/firestore";

/**
 * character : "maetel" | "rukawa" | "lotas_kun" | "lotas_girl"
 * text      : 読み上げたい文字列
 */
export async function speak(character, text) {
  const db = getFirestore();

  try {
    const ref = doc(db, "voiceMaps", character);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      console.error("voiceMaps not found:", character);
      return;
    }

    const { speaker, delayMs } = snap.data();

    setTimeout(async () => {
      await fetch("http://127.0.0.1:50021/audio_query?text=" +
        encodeURIComponent(text) +
        "&speaker=" + speaker,
        { method: "POST" }
      )
        .then(res => res.json())
        .then(query =>
          fetch("http://127.0.0.1:50021/synthesis?speaker=" + speaker, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(query)
          })
        )
        .then(res => res.arrayBuffer())
        .then(buf => {
          const blob = new Blob([buf], { type: "audio/wav" });
          const audio = new Audio(URL.createObjectURL(blob));
          audio.play();
        });
    }, delayMs);

  } catch (e) {
    console.error("voiceEngine error", e);
  }
}
