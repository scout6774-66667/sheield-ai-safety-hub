# Launch isolated Pipeline B (Plate OCR) FastAPI service on Windows
$ErrorActionPreference = "Stop"
$VenvPy = Join-Path $PSScriptRoot ".venv_plate_ocr\Scripts\python.exe"
if (-not (Test-Path $VenvPy)) {
    throw "Isolated venv missing. Run .\services\plate_ocr\setup_isolated_venv.ps1 first."
}
Set-Location $PSScriptRoot
& $VenvPy -m uvicorn app:app --host 127.0.0.1 --port 8001
