$ErrorActionPreference = 'Stop'
$siteUrl = 'http://127.0.0.1:4173'
try {
    $null = Invoke-WebRequest -Uri "$siteUrl/api/music" -UseBasicParsing
} catch {
    Start-Process -FilePath 'node' -ArgumentList 'server.cjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
}
Write-Host "Buka $siteUrl di browser. Lagu disimpan di saved-music.json."
