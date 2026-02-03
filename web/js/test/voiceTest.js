import { speak } from "../engine/voiceEngine.js";

window.testVoice = () => {
  speak("maetel", "研修を開始します。全体の流れを確認しましょう。");
  speak("rukawa", "要点だけ言う。ここが重要だ。");
  speak("lotas_kun", "白書に基づいて解説します。");
  speak("lotas_girl", "ほな行こか！ちゃんと考えてや！");
};
