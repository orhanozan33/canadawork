Param(
  [Parameter(Mandatory = $false)]
  [string]$DestinationRoot = "C:\Users\orhan\OneDrive\Masaüstü\canadawork",
  [Parameter(Mandatory = $false)]
  [string]$DatabaseUrl = $null,
  [Parameter(Mandatory = $false)]
  [string]$PgDumpPath = $null
)

$ErrorActionPreference = "Stop"

function Ensure-Directory {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) {
    New-Item -ItemType Directory -Path $Path | Out-Null
  }
}

function Get-Timestamp {
  return (Get-Date -Format "yyyy-MM-dd_HH-mm-ss")
}

function Read-DatabaseUrl {
  if ($DatabaseUrl) { return $DatabaseUrl }
  $envFile = Join-Path -Path (Join-Path -Path $PSScriptRoot -ChildPath "..\backend") -ChildPath ".env"
  if (Test-Path -LiteralPath $envFile) {
    $line = (Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1)
    if ($line) {
      $value = $line -replace '^\s*DATABASE_URL\s*=\s*', ''
      $value = $value.Trim('"').Trim("'").Trim()
      if ($value) { return $value }
    }
  }
  if ($env:DATABASE_URL) { return $env:DATABASE_URL }
  return $null
}

function Backup-Code {
  param([string]$DestinationRoot, [string]$Timestamp)

  # Her zaman repo kökünden kopyala (script nereden çağrılırsa çağrılsın)
  $repoRoot = Split-Path -Path $PSScriptRoot -Parent
  $tempDir = Join-Path $env:TEMP ("armut_backup_" + $Timestamp)
  if (Test-Path -LiteralPath $tempDir) { Remove-Item -LiteralPath $tempDir -Recurse -Force }
  New-Item -ItemType Directory -Path $tempDir | Out-Null

  # Mirror project excluding heavy/runtime directories
  $excludeDirs = @(
    "node_modules", ".git", "dist", "build", ".next", ".turbo", "out", ".cache", "temp_yedek_backup"
  )
  $excludeFiles = @("*.log")

  $robocopyArgs = @($repoRoot,$tempDir,"/MIR","/NFL","/NDL","/NJH","/NJS","/NP")
  foreach ($d in $excludeDirs) { $robocopyArgs += @("/XD",$d) }
  foreach ($f in $excludeFiles) { $robocopyArgs += @("/XF",$f) }
  robocopy @robocopyArgs | Out-Null

  $codeZip = Join-Path $DestinationRoot ("armut_code_" + $Timestamp + ".zip")
  if (Test-Path -LiteralPath $codeZip) { Remove-Item -LiteralPath $codeZip -Force }
  Compress-Archive -Path (Join-Path $tempDir "*") -DestinationPath $codeZip -Force

  Remove-Item -LiteralPath $tempDir -Recurse -Force
  return $codeZip
}

function Backup-Database {
  param([string]$DestinationRoot, [string]$Timestamp)
  $dbUrl = Read-DatabaseUrl
  if (-not $dbUrl) {
    Write-Warning "DATABASE_URL bulunamadı (.env veya ortam değişkeni). DB yedeği atlandı."
    return $null
  }

  function Resolve-PgDump {
    if ($PgDumpPath -and (Test-Path -LiteralPath $PgDumpPath)) { return $PgDumpPath }
    # 0) Explicit override via env var PG_DUMP_PATH
    if ($env:PG_DUMP_PATH -and (Test-Path -LiteralPath $env:PG_DUMP_PATH)) {
      return $env:PG_DUMP_PATH
    }
    # 1) If pg_dump already in PATH
    $cmd = Get-Command pg_dump -ErrorAction SilentlyContinue
    $inPath = if ($cmd) { $cmd.Source } else { $null }
    if ($inPath) { return $inPath }
    # 2) Try common installation locations
    $candidates = @()
    if ($env:ProgramFiles)      { $candidates += (Join-Path $env:ProgramFiles      "PostgreSQL") }
    if ($env:ProgramFilesx86)   { $candidates += (Join-Path $env:ProgramFilesx86   "PostgreSQL") }
    foreach ($root in $candidates) {
      if (Test-Path -LiteralPath $root) {
        Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue | ForEach-Object {
          $bin = Join-Path $_.FullName "bin\pg_dump.exe"
          if (Test-Path -LiteralPath $bin) { return $bin }
        }
      }
    }
    return $null
  }

  $pgDump = Resolve-PgDump
  if (-not $pgDump) {
    throw "pg_dump bulunamadı. Lütfen PostgreSQL bin klasörünü PATH'e ekleyin veya pg_dump tam yolunu ekleyin."
  }

  $dumpPath = Join-Path $DestinationRoot ("canadawork_" + $Timestamp + ".dump")
  # Prisma tarzı URL'lerde ?schema=public gibi query olabilir; pg_dump kabul etmiyor. Query string'i temizle.
  $dbUrlForDump = ($dbUrl -replace '\?.*$', '')
  # Log: güvenli (parolasız) bağlantı bilgisi
  $safeUrl = ($dbUrlForDump -replace '://([^:]+):([^@]+)@','://$1:***@')
  Write-Host ("pg_dump yolu: " + $pgDump) -ForegroundColor DarkGray
  Write-Host ("pg_dump DB:   " + $safeUrl) -ForegroundColor DarkGray
  $pgDumpArgs = @("--dbname=$dbUrlForDump","--format=custom","--file=$dumpPath","--verbose")
  & "$pgDump" @pgDumpArgs
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0 -or -not (Test-Path -LiteralPath $dumpPath) -or ((Get-Item -LiteralPath $dumpPath).Length -eq 0)) {
    if (Test-Path -LiteralPath $dumpPath) {
      try { Remove-Item -LiteralPath $dumpPath -Force } catch {}
    }
    throw "pg_dump başarısız oldu (exit $exitCode). pg_dump yolu: $pgDump"
  }
  return $dumpPath
}

Ensure-Directory -Path $DestinationRoot
$ts = Get-Timestamp

Write-Host "Kod yedeği alınıyor..." -ForegroundColor Cyan
$codeZip = Backup-Code -DestinationRoot $DestinationRoot -Timestamp $ts
Write-Host "Kod yedeği: $codeZip" -ForegroundColor Green

Write-Host "Veritabanı yedeği alınıyor..." -ForegroundColor Cyan
$dbDump = $null
try {
  $dbDump = Backup-Database -DestinationRoot $DestinationRoot -Timestamp $ts
} catch {
  Write-Warning "DB yedeği alınamadı: $($_.Exception.Message)"
}
if ($dbDump) {
  Write-Host "DB yedeği: $dbDump" -ForegroundColor Green
} else {
  Write-Host "DB yedeği oluşturulmadı (DATABASE_URL bulunamadı veya pg_dump yok)." -ForegroundColor Yellow
}

Write-Host "Yedekleme tamamlandı. Hedef: $DestinationRoot" -ForegroundColor Green


