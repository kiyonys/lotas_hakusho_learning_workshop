Set-Location (Split-Path $MyInvocation.MyCommand.Path) | Out-Null
Set-Location .. | Out-Null

$port = 8010
Start-Process -WindowStyle Normal -FilePath "python" -ArgumentList "-m http.server $port" -WorkingDirectory (Get-Location) | Out-Null
Start-Sleep -Seconds 1
Start-Process "http://localhost:$port/docs/index.html" | Out-Null
