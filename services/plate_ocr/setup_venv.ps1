# Isolated venv setup for Pipeline B (Windows PowerShell)
$ErrorActionPreference = "Stop"
$VenvDir = Join-Path $PSScriptRoot ".venv_plate_ocr"
python -m venv $VenvDir
& (Join-Path $VenvDir "Scripts\python.exe") -m pip install --upgrade pip
& (Join-Path $VenvDir "Scripts\pip.exe") install -r (Join-Path $PSScriptRoot "requirements.txt")
Write-Host "Isolated Plate OCR venv ready at $VenvDir"
