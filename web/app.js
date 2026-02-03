import { voxAvailable } from "./assets/audio/voicevox.js";

(async()=>{
  const ok = await voxAvailable();
  if(!ok){
    const bar = document.createElement("div");
    bar.style.cssText="background:#b91c1c;color:#fff;padding:8px 12px;font-weight:900";
    bar.textContent = "VOICEVOX未起動： http://127.0.0.1:50021/docs を起動してから進行してください";
    document.body.prepend(bar);
  }
})();
