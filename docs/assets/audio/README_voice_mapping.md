# VOICEVOX 音声マッピング定義（FixC / 研修生共通）

## 基本ルール
- 音声は「マス到達」「評価操作」の演出用
- 文言そのものは台帳（ledger.fix10.2.json）がSSOT
- 音声は補助（無音mp3でも可）

---

## 必須ファイル配置

docs/assets/audio/
 ├─ arrive.mp3      # マス到達
 ├─ score_o.mp3     # ○
 ├─ score_d.mp3     # △
 ├─ score_x.mp3     # ✕

---

## キャラ別（VOICEVOX想定）

- ナビロータス（要点）
- ロータスくん（解説）
- ロータスガール（問い・盛り上げ）
- メーテル（進行）

※ 初期実装では arrive / score のみ使用  
※ 各マスの voiceText は TTS生成対象（将来拡張）

---

## 台帳との対応関係

- square.no        : マス番号
- square.voiceText : 読み上げ元テキスト
- square.firestoreKey : ログ識別子

---

## 運用メモ

- 音声が無くても研修は成立する
- 音声は「雰囲気を作るための演出」
- 本質は問いと対話
