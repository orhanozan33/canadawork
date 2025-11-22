Param(
  [Parameter(Mandatory = $false)]
  [string]$DestinationRoot = "C:\Users\orhan\OneDrive\Masaüstü\canadawork"
)

$ErrorActionPreference = "Stop"

$backupScript = Join-Path $PSScriptRoot "backup.ps1"
if (-not (Test-Path -LiteralPath $backupScript)) {
  Write-Error "backup.ps1 bulunamadı: $backupScript"
  exit 1
}

Write-Host "▶ Yedekleme başlatılıyor (hedef: $DestinationRoot)..." -ForegroundColor Cyan
powershell -ExecutionPolicy Bypass -File $backupScript -DestinationRoot $DestinationRoot
if ($LASTEXITCODE -ne 0) {
  Write-Error "Yedekleme başarısız."
  exit $LASTEXITCODE
}
Write-Host "✅ Yedekleme tamamlandı." -ForegroundColor Green


