// Stage Manager (A/B/C slots x S/M/L sizes) - no fixed seat, no bias.
// This file is loaded by Fix7/FixC pages when they want character appearance overlay.

const SSOT_STAGE = (() => {
  const state = {
    last: { char:null, slot:null, size:null },
    counts: { maetel:0, lotas_kun:0, lotas_girl:0, rukawa:0 },
    slotCounts: { A:0, B:0, C:0 },
    sizeCounts: { S:0, M:0, L:0 },
    imgIdx: { maetel:0, lotas_kun:0, lotas_girl:0, rukawa:0 }
  };

  function pickLeast(map, avoid){
    const entries = Object.entries(map).sort((a,b)=>a[1]-b[1]);
    for(const [k] of entries){
      if(k!==avoid) return k;
    }
    return entries[0]?.[0] || null;
  }

  function ensureStageRoot(){
    let root = document.getElementById("ssot-stage-root");
    if(root) return root;
    root = document.createElement("div");
    root.id = "ssot-stage-root";
    root.style.position = "absolute";
    root.style.inset = "0";
    root.style.pointerEvents = "none";
    root.style.zIndex = "50";

    // slots container bottom overlay
    const bar = document.createElement("div");
    bar.id = "ssot-stage-bar";
    bar.style.position = "absolute";
    bar.style.left = "0";
    bar.style.right = "0";
    bar.style.bottom = "0";
    bar.style.display = "grid";
    bar.style.gridTemplateColumns = "1fr 1fr 1fr";
    bar.style.gap = "10px";
    bar.style.padding = "10px";
    bar.style.pointerEvents = "none";

    const mk = (slot)=> {
      const d = document.createElement("div");
      d.className = "ssot-stage-slot";
      d.dataset.slot = slot;
      d.style.height = "160px";
      d.style.borderRadius = "14px";
      d.style.border = "1px solid rgba(0,0,0,.08)";
      d.style.background = "rgba(255,255,255,.75)";
      d.style.backdropFilter = "blur(6px)";
      d.style.display = "grid";
      d.style.placeItems = "center";
      d.style.overflow = "hidden";
      d.style.position = "relative";
      d.style.pointerEvents = "none";

      const img = document.createElement("img");
      img.alt = "";
      img.className = "ssot-stage-img";
      img.style.maxHeight = "100%";
      img.style.maxWidth = "100%";
      img.style.objectFit = "contain";
      img.style.transformOrigin = "bottom center";
      img.style.filter = "drop-shadow(0 10px 18px rgba(0,0,0,.25))";
      img.style.opacity = "0";
      img.style.transition = "opacity .18s ease, transform .18s ease";
      d.appendChild(img);

      const cap = document.createElement("div");
      cap.className = "ssot-stage-caption";
      cap.style.position = "absolute";
      cap.style.left = "10px";
      cap.style.right = "10px";
      cap.style.bottom = "10px";
      cap.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", Meiryo, sans-serif';
      cap.style.fontSize = "12px";
      cap.style.fontWeight = "800";
      cap.style.color = "#0f172a";
      cap.style.textShadow = "0 1px 0 rgba(255,255,255,.6)";
      cap.style.pointerEvents = "none";
      cap.style.display = "none";
      d.appendChild(cap);

      return d;
    };

    bar.appendChild(mk("A"));
    bar.appendChild(mk("B"));
    bar.appendChild(mk("C"));

    root.appendChild(bar);
    return root;
  }

  function attachTo(container){
    const root = ensureStageRoot();
    container.style.position = container.style.position || "relative";
    container.appendChild(root);
  }

  function nextImagePath(char, size){
    // expects: docs/assets/img/<char>/<S|M|L>/*.png
    // We'll discover list via global manifest if provided; else construct sequential names.
    const m = window.SSOT_ASSET_MANIFEST;
    if(m && m.images && m.images[char] && m.images[char][size] && m.images[char][size].length){
      const list = m.images[char][size];
      const i = state.imgIdx[char] % list.length;
      state.imgIdx[char] += 1;
      return list[i];
    }
    // fallback (user will place actual files and provide manifest)
    return `assets/img/${char}/${size}/01.png`;
  }

  function sizeScale(size){
    if(size==="S") return 0.7;
    if(size==="M") return 0.9;
    return 1.05;
  }

  function show({ character, text="", size=null, slot=null }){
    const root = document.getElementById("ssot-stage-root");
    if(!root) return;

    const chosenChar = character || pickLeast(state.counts, state.last.char);
    const chosenSlot = slot || pickLeast(state.slotCounts, state.last.slot);
    const chosenSize = size || pickLeast(state.sizeCounts, state.last.size);

    state.counts[chosenChar] = (state.counts[chosenChar]||0)+1;
    state.slotCounts[chosenSlot] = (state.slotCounts[chosenSlot]||0)+1;
    state.sizeCounts[chosenSize] = (state.sizeCounts[chosenSize]||0)+1;
    state.last = { char: chosenChar, slot: chosenSlot, size: chosenSize };

    const slotEl = root.querySelector(`.ssot-stage-slot[data-slot="${chosenSlot}"]`);
    if(!slotEl) return;
    const img = slotEl.querySelector(".ssot-stage-img");
    const cap = slotEl.querySelector(".ssot-stage-caption");

    img.src = nextImagePath(chosenChar, chosenSize);
    img.style.transform = `scale(${sizeScale(chosenSize)})`;
    img.style.opacity = "1";

    if(text){
      cap.textContent = text;
      cap.style.display = "block";
    }else{
      cap.style.display = "none";
    }

    // fade out others slightly (no fixed seat)
    root.querySelectorAll(".ssot-stage-slot").forEach(el=>{
      const i = el.querySelector(".ssot-stage-img");
      if(el===slotEl){
        i.style.opacity = "1";
      }else{
        i.style.opacity = "0.35";
      }
    });

    return { character: chosenChar, slot: chosenSlot, size: chosenSize };
  }

  function hide(){
    const root = document.getElementById("ssot-stage-root");
    if(!root) return;
    root.querySelectorAll(".ssot-stage-img").forEach(i=> i.style.opacity="0");
    root.querySelectorAll(".ssot-stage-caption").forEach(c=> c.style.display="none");
  }

  return { attachTo, show, hide, _state: state };
})();

window.SSOT_STAGE = SSOT_STAGE;
