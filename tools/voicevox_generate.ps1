# VOICEVOX local API -> audio auto generation (PowerShell)
# Reads: docs/assets/audio/voicevox_manifest.csv
# Writes: docs/assets/audio/*.wav and (if ffmpeg exists) *.mp3
# VOICEVOX URL: http://127.0.0.1:50021 (override by $env:VOICEVOX_URL)

$VOICEVOX = $env:VOICEVOX_URL
if ([string]::IsNullOrWhiteSpace($VOICEVOX)) { $VOICEVOX = "http://127.0.0.1:50021" }

$ROOT = Resolve-Path (Join-Path $PSScriptRoot "..")
$AUDIO_DIR = Join-Path $ROOT "docs\assets\audio"
$MANIFEST = Join-Path $AUDIO_DIR "voicevox_manifest.csv"

if (!(Test-Path $MANIFEST)) { Write-Host "Manifest not found: $MANIFEST"; exit 1 }
New-Item -ItemType Directory -Force -Path $AUDIO_DIR | Out-Null

function Has-Ffmpeg {
  $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
  return $null -ne $cmd
}

$ffmpeg = Has-Ffmpeg
Write-Host "VOICEVOX: $VOICEVOX"
Write-Host "AUDIO_DIR: $AUDIO_DIR"
Write-Host ("ffmpeg: " + ($(if($ffmpeg){"FOUND"} else {"NOT FOUND (wav only)"})))

# Check speakers endpoint reachable
try {
  $speakers = Invoke-RestMethod -Uri "$VOICEVOX/speakers" -Method GET
} catch {
  Write-Host "ERROR: VOICEVOX API not reachable. Start VOICEVOX engine first."
  Write-Host $_
  exit 1
}

function Resolve-SpeakerId($token) {
  if ($token -match '^\d+$') { return [int]$token }
  $tok = $token.ToLower()

  foreach ($sp in $speakers) {
    $spName = ($sp.name + "").ToLower()
    if ($spName.Contains($tok)) { return [int]$sp.styles[0].id }
    foreach ($st in $sp.styles) {
      $stName = ($st.name + "").ToLower()
      if ($stName.Contains($tok)) { return [int]$st.id }
    }
  }
  throw "speaker token '$token' could not be matched. Open $VOICEVOX/speakers"
}

$rows = Import-Csv $MANIFEST
foreach ($row in $rows) {
  $out = ($row.file + "").Trim()
  $speaker = ($row.speaker + "").Trim()
  $text = ($row.text + "").Trim()
  if ([string]::IsNullOrWhiteSpace($out) -or [string]::IsNullOrWhiteSpace($speaker) -or [string]::IsNullOrWhiteSpace($text)) {
    Write-Host "SKIP invalid row"
    continue
  }

  $id = Resolve-SpeakerId $speaker
  Write-Host ("GEN speaker=" + $speaker + " id=" + $id + " -> " + $out)

  $encText = [System.Web.HttpUtility]::UrlEncode($text)
  $aq = Invoke-RestMethod -Uri "$VOICEVOX/audio_query?text=$encText&speaker=$id" -Method POST

  $wavPath = Join-Path $AUDIO_DIR ([System.IO.Path]::GetFileNameWithoutExtension($out) + ".wav")
  $mp3Path = Join-Path $AUDIO_DIR $out

  $wavBytes = Invoke-WebRequest -Uri "$VOICEVOX/synthesis?speaker=$id" -Method POST -Body ($aq | ConvertTo-Json -Depth 10) -ContentType "application/json"
  [System.IO.File]::WriteAllBytes($wavPath, $wavBytes.Content)

  if ($ffmpeg) {
    & ffmpeg -y -i $wavPath -vn -codec:a libmp3lame -q:a 4 $mp3Path | Out-Null
  }
}

Write-Host "DONE. If ffmpeg was not found, only .wav are created (app will fallback)."
