import { STAGE_RULE } from "./stageRule.js";

export const STAGE_ENGINE = (() => {

  function renderCharacter(characterId, stageType) {
    const rule = STAGE_RULE[stageType];
    if (!rule) throw new Error("Invalid stage type");

    const el = document.getElementById("character-stage");
    if (!el) return;

    el.dataset.character = characterId;
    el.dataset.stage = rule.name;
    el.style.transform = `scale(${rule.scale})`;
    el.style.display = "block";
  }

  function hide() {
    const el = document.getElementById("character-stage");
    if (el) el.style.display = "none";
  }

  return {
    renderCharacter,
    hide
  };
})();
