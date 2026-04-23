$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

$iconSource = Join-Path $PSScriptRoot "favicon.ico"

Write-Host "========================================"
Write-Host "  提案資料ビルダー EXE 作成"
Write-Host "========================================"
Write-Host ""

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    $python = Get-Command py -ErrorAction SilentlyContinue
}

if (-not $python) {
    Write-Host "[ERROR] Python が見つかりませんでした。" -ForegroundColor Red
    Write-Host "https://www.python.org/downloads/ から Python を入れてください。"
    exit 1
}

if ($python.Name -eq "py") {
    $pythonArgs = @("-3")
} else {
    $pythonArgs = @()
}

if (-not (Test-Path -LiteralPath $iconSource)) {
    Write-Host "[ERROR] favicon.ico が見つかりませんでした。" -ForegroundColor Red
    exit 1
}

Write-Host "[1/3] 必要なパッケージを確認しています..."
& $python.Source @pythonArgs -m pip install pyinstaller pywebview --quiet

Get-Process | Where-Object {
    $_.Path -like "*\提案資料ビルダー.exe" -or $_.ProcessName -eq "提案資料ビルダー"
} | ForEach-Object {
    Write-Host "起動中の提案資料ビルダーを閉じています..."
    try {
        Stop-Process -Id $_.Id -Force -ErrorAction Stop
    } catch {
        Write-Host "すでに終了していたため、そのまま続行します。"
    }
}

Write-Host "[2/3] 古い成果物を整理し、アイコンを同期しています..."
Copy-Item -LiteralPath $iconSource -Destination (Join-Path $PSScriptRoot "素材\アプリアイコン.ico") -Force
if (Test-Path -LiteralPath "ビルド中") {
    Remove-Item -LiteralPath "ビルド中" -Recurse -Force
}
if (Test-Path -LiteralPath "配布用\提案資料ビルダー.exe") {
    Remove-Item -LiteralPath "配布用\提案資料ビルダー.exe" -Force
}

Write-Host "[3/3] EXE を作成しています..."
& $python.Source @pythonArgs -m PyInstaller `
    --noconfirm `
    --clean `
    --onefile `
    --windowed `
    --name "提案資料ビルダー" `
    --distpath "配布用" `
    --workpath "ビルド中" `
    --icon "favicon.ico" `
    --add-data "提案資料ビルダー.html;." `
    --add-data "画面スタイル.css;." `
    --add-data "画面制御.js;." `
    --add-data "スライド定義.js;." `
    --add-data "素材;素材" `
    --add-data "同梱ライブラリ;同梱ライブラリ" `
    起動.py

Write-Host "完了しました。" -ForegroundColor Green
Write-Host ""
Write-Host "出力先:"
Write-Host "  配布用"
Write-Host ""
Write-Host "配布用フォルダの EXE をそのまま共有できます。"
