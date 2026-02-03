# ロータス白書勉強会｜研修運営当日マニュアル（講師用）

---

## 研修スタートURL（講師が最初に開く）
https://lotas-hakusho-ssot.web.app/

---

## PowerShellを「正本フォルダで開く」正規手順（重要）

右クリックの「PowerShellをここで開く」は環境によって出ません。  
**必ずこの方法で開きます。**

1) エクスプローラーで正本フォルダを開く  
C:\Users\オートサービス土井\Desktop\lotas_hakusho_learning_workshop

2) 上のアドレスバーをクリック → そのまま `powershell` と入力 → Enter

3) PowerShellの行頭がこれになれば合格  
PS C:\Users\オートサービス土井\Desktop\lotas_hakusho_learning_workshop>

---

## 研修開始（最短手順）

1. 研修スタートURLを開く  
   https://lotas-hakusho-ssot.web.app/

2. FixCを起動（スクリーン共有）  
   https://lotas-hakusho-ssot.web.app/app_fixC.html

3. 研修生へ案内（スマホ入力）  
   入口：https://lotas-hakusho-ssot.web.app/entry.html  
   入力：https://lotas-hakusho-ssot.web.app/entry_vote.html

4. ルーレット  
   https://lotas-hakusho-ssot.web.app/roulette.html

5. Admin（二層評価）  
   https://lotas-hakusho-ssot.web.app/admin/index.html

---

## 音声（VOICEVOX）生成（任意・演出強化）

VOICEVOX 0.25.x を起動し、ブラウザで以下が開くことを確認：
http://127.0.0.1:50021/docs

PowerShell（正本フォルダ）で：
cd tools
python voicevox_generate.py

生成物の確認：
dir docs\assets\audio
（arrive.mp3 / score_o.mp3 / score_d.mp3 / score_x.mp3 / sq_01.wav〜 があればOK）

---

以上。
