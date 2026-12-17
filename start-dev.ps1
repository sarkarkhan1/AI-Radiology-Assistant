# Starts both the FastAPI backend (port 8001) and Vite frontend (port 5174)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$python = "$env:LOCALAPPDATA\Python\bin\python.exe"
if (-not (Test-Path $python)) { $python = "python" }

$node = "$env:LOCALAPPDATA\Programs\nodejs\node.exe"
if (-not (Test-Path $node)) { $node = "node" }

Write-Host "Starting FastAPI backend on http://127.0.0.1:8001 ..."
$backendProc = Start-Process -FilePath $python -ArgumentList "-m", "uvicorn", "app.main:app", "--app-dir", "backend", "--host", "127.0.0.1", "--port", "8001" -PassThru

Write-Host "Starting Vite frontend on http://localhost:5174 ..."
try {
  & $node "node_modules/vite/bin/vite.js" --port 5174
} finally {
  if ($backendProc -and -not $backendProc.HasExited) {
    Stop-Process -Id $backendProc.Id -Force
  }
}
