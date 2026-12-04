$ErrorActionPreference = 'Stop'
$siteUrl = 'http://127.0.0.1:4173'

# Restart existing server on port 4173 so latest files & routes are always active
$existing = Get-NetTCPConnection -LocalPort 4173 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    foreach ($conn in $existing) {
        Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Milliseconds 300
}

Start-Process -FilePath 'node' -ArgumentList 'server.cjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
Start-Sleep -Milliseconds 400
Write-Host "Server diperbarui! Buka $siteUrl di browser."
