export const VOX_BASE = "http://127.0.0.1:50021";

export async function voxAvailable(){
  try{
    const r = await fetch(`${VOX_BASE}/version`, {method:"GET"});
    return r.ok;
  }catch{ return false; }
}

export async function speakVoiceVox(text, speaker=1){
  if(!text) return;
  const q = await fetch(`${VOX_BASE}/audio_query?text=${encodeURIComponent(text)}&speaker=${speaker}`, {method:"POST"});
  if(!q.ok) throw new Error("voicevox audio_query failed");
  const query = await q.json();
  const s = await fetch(`${VOX_BASE}/synthesis?speaker=${speaker}`, {
    method:"POST",
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify(query)
  });
  if(!s.ok) throw new Error("voicevox synthesis failed");
  const buf = await s.arrayBuffer();
  const url = URL.createObjectURL(new Blob([buf], {type:"audio/wav"}));
  const a = new Audio(url);
  await a.play();
  a.onended = ()=>URL.revokeObjectURL(url);
}
