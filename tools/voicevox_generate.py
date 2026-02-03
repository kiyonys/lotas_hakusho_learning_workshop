# -*- coding: utf-8 -*-
import csv
from pathlib import Path
import requests
import sys
import time

VOICEVOX = "http://127.0.0.1:50021"

MANIFEST = Path("docs/assets/audio/voicevox_manifest.csv")
OUTDIR   = Path("docs/assets/audio")
OUTDIR.mkdir(parents=True, exist_ok=True)

# まずは固定（あとで4キャラ分を割り当て拡張）
SPEAKER_ID = 1

def die(msg):
    print("ERROR:", msg)
    sys.exit(1)

def check_voicevox():
    try:
        r = requests.get(f"{VOICEVOX}/version", timeout=3)
        print("VOICEVOX version:", r.text)
        return True
    except Exception as e:
        print("VOICEVOX not reachable:", repr(e))
        return False

def synth_wav(text: str, speaker: int) -> bytes:
    q = requests.post(f"{VOICEVOX}/audio_query", params={"text": text, "speaker": speaker}, timeout=10)
    q.raise_for_status()
    query = q.json()

    s = requests.post(f"{VOICEVOX}/synthesis", params={"speaker": speaker}, json=query, timeout=30)
    s.raise_for_status()
    return s.content

def main():
    print("=== VOICEVOX GENERATE (WAV) START ===")

    if not MANIFEST.exists():
        die(f"manifest not found: {MANIFEST}")

    if not check_voicevox():
        die("Open VOICEVOX and confirm http://127.0.0.1:50021/docs")

    rows = list(csv.DictReader(MANIFEST.open(encoding="utf-8")))
    if len(rows) == 0:
        die("manifest has 0 rows")

    for i, row in enumerate(rows, start=1):
        key = row.get("key","").strip()
        text = row.get("voiceText","").strip()
        if not key:
            print("SKIP: empty key")
            continue
        if not text:
            text = "（テキスト未設定）"

        out = OUTDIR / f"{key}.wav"
        try:
            wav = synth_wav(text, SPEAKER_ID)
            out.write_bytes(wav)
            print(f"[{i}/{len(rows)}] Generated:", out)
        except Exception as e:
            print("FAILED:", key, "reason:", repr(e))

        time.sleep(0.1)

    print("=== DONE ===")
    print("Check: dir docs\\assets\\audio")

if __name__ == "__main__":
    main()
