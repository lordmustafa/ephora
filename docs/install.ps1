$ErrorActionPreference = "Stop"
$InstallerUrl = "https://github.com/lordmustafa/ephora/releases/latest/download/Ephora-Windows-Setup.exe"
$TempExe = Join-Path $env:TEMP "Ephora-Windows-Setup.exe"

Write-Host "==> Downloading Ephora Desktop Installer for Windows..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $InstallerUrl -OutFile $TempExe -UseBasicParsing

Write-Host "==> Launching Ephora Windows Setup..." -ForegroundColor Green
Start-Process -FilePath $TempExe -Wait
Remove-Item $TempExe -ErrorAction SilentlyContinue
