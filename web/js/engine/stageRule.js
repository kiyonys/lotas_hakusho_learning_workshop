/**
 * stageRule.js
 * 研修会場での「見える大きさ」基準を定義
 */

export const STAGE_RULE = {
  LARGE: {
    name: "large",
    scale: 1.0,
    usage: "全体説明・開始・締め"
  },
  MEDIUM: {
    name: "medium",
    scale: 0.7,
    usage: "進行中の解説・ナビ"
  },
  SMALL: {
    name: "small",
    scale: 0.4,
    usage: "補足・音声のみ演出"
  }
};
