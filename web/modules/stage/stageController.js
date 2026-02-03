/**
 * STAGE CONTROLLER R5
 *
 * 目的：
 * ・キャラの「出演」をイベント駆動で制御
 * ・固定ステージ／固定位置を排除
 * ・サイズ／位置／素材の偏りを排除
 *
 * 想定イベント：
 * ・マス到達
 * ・SWOT判定完了
 * ・ルーレット停止
 */

const CHARACTERS = ["maetel", "rukawa", "lotas_kun", "lotas_girl"];
const SIZES = ["S", "M", "L"];

// サイズ倍率（CSS transform 用）
const SIZE_SCALE = {
  S: 0.6,
  M: 0.85,
  L: 1.1
};

// 出演履歴（セッション内）
const history = {
  count: {
    maetel: 0,
    rukawa: 0,
    lotas_kun: 0,
    lotas_girl: 0
  },
  lastPositions: []
};

/**
 * ステージ初期化
 * @param {HTMLElement} stageRoot
 */
export function initStage(stageRoot) {
  if (!stageRoot) throw new Error("stageRoot missing");

  stageRoot.innerHTML = "";
  stageRoot.style.position = "absolute";
  stageRoot.style.inset = "0";
  stageRoot.style.pointerEvents = "none";
}

/**
 * キャラ出演（メイン）
 * @param {Object} params
 * @param {HTMLElement} params.stageRoot
 * @param {Object} params.assets キャラ画像定義
 */
export function showCharacter({ stageRoot, assets }) {
  const char = pickCharacter();
  const size = pickSize();
  const pos = pickPosition(stageRoot);

  history.count[char]++;

  const img = document.createElement("img");
  img.src = pickAsset(assets[char]);
  img.className = `stage-char stage-${char}`;
  img.style.position = "absolute";
  img.style.left = `${pos.x}px`;
  img.style.top = `${pos.y}px`;
  img.style.transform = `scale(${SIZE_SCALE[size]})`;
  img.style.transition = "transform 0.3s ease, opacity 0.3s ease";
  img.style.opacity = "0";

  stageRoot.appendChild(img);

  requestAnimationFrame(() => {
    img.style.opacity = "1";
  });

  // 自動退場（研修テンポ維持）
  setTimeout(() => {
    img.style.opacity = "0";
    setTimeout(() => img.remove(), 300);
  }, 3000);
}

/* ===============================
   内部ロジック
   =============================== */

/**
 * 出演キャラ選定（出演回数が少ない順を優先）
 */
function pickCharacter() {
  const sorted = CHARACTERS.slice().sort(
    (a, b) => history.count[a] - history.count[b]
  );
  return sorted[0];
}

/**
 * サイズ選定（均等ランダム）
 */
function pickSize() {
  return SIZES[Math.floor(Math.random() * SIZES.length)];
}

/**
 * 表示位置選定（直近位置を避ける）
 */
function pickPosition(stageRoot) {
  const rect = stageRoot.getBoundingClientRect();

  let pos;
  let guard = 0;

  do {
    pos = {
      x: Math.random() * (rect.width - 200),
      y: Math.random() * (rect.height - 200)
    };
    guard++;
  } while (isNearLast(pos) && guard < 10);

  history.lastPositions.push(pos);
  if (history.lastPositions.length > 5) {
    history.lastPositions.shift();
  }

  return pos;
}

/**
 * 直近位置との距離判定
 */
function isNearLast(pos) {
  return history.lastPositions.some(p => {
    const dx = p.x - pos.x;
    const dy = p.y - pos.y;
    return Math.sqrt(dx * dx + dy * dy) < 150;
  });
}

/**
 * キャラ素材選定（複数画像からランダム）
 */
function pickAsset(list) {
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error("character assets missing");
  }
  return list[Math.floor(Math.random() * list.length)];
}
