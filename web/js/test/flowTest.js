import { onArriveSquare } from "../engine/flowEngine.js";

window.testFlow = async () => {
  await onArriveSquare({
    squareNo: 3,
    ledgerCell: {
      title: "地域連携",
      voice: "lotas_girl"
    },
    ctx: {
      branch: "大阪府支部",
      block: "近畿",
      staffCount: 12
    },
    swotService: "http://localhost:5001/YOUR_PROJECT/us-central1/runSwot"
  });
};
