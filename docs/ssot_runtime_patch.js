// SSOT Runtime Patch (non-invasive)
// Provides event bus for ARRIVE / SCORE etc, optional Firestore logging, optional VOICEVOX speak.

import { firebaseConfig, VOICEVOX_BASE } from "./firebase_config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let db=null;
try{ db = getFirestore(initializeApp(firebaseConfig)); }catch(e){}

export function ssotLog(col, payload){
  if(!db) return Promise.resolve(false);
  return addDoc(collection(db,col),{...payload, createdAt: serverTimestamp()}).then(()=>true).catch(()=>false);
}

export async function ssotSpeak(text, speaker=1){
  if(!text) return;
  try{
    const q = await fetch(`${VOICEVOX_BASE}/audio_query?text=${encodeURIComponent(text)}&speaker=${speaker}`, {method:'POST'});
    if(!q.ok) throw new Error('vq');
    const query = await q.json();
    const s = await fetch(`${VOICEVOX_BASE}/synthesis?speaker=${speaker}`, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(query)
    });
    if(!s.ok) throw new Error('vs');
    const buf = await s.arrayBuffer();
    const url = URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
    const a = new Audio(url);
    a.play();
    a.onended=()=>URL.revokeObjectURL(url);
    return;
  }catch(e){
    if(!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang='ja-JP'; u.rate=1.02;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
}

// Event bridge
window.addEventListener("SSOT_ANNOUNCE", async (ev)=>{
  const d = ev.detail || {};
  // stage
  if(window.SSOT_STAGE && d.containerId){
    const c = document.getElementById(d.containerId);
    if(c) window.SSOT_STAGE.attachTo(c);
  }
  if(window.SSOT_STAGE){
    window.SSOT_STAGE.show({ character: d.character, text: d.text, size: d.size, slot: d.slot });
  }
  // voice
  const speaker = Number(d.speakerId ?? 1);
  if(d.voiceText) await ssotSpeak(d.voiceText, speaker);
});

// Optional: FixC roulette.html writes FIXC_LAST_SPIN; pages can poll it.
