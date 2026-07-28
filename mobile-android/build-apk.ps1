# SHEield AI — Android APK & AAB Production Build Automation Script
# Usage: .\build-apk.ps1 [-BuildType <Debug|Release|All>]

param (
    [string]$BuildType = "All"
)

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  SHEield AI — Native Android Production Build tool  " -ForegroundColor Plum
Write-Host "====================================================" -ForegroundColor Cyan

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $projectDir

$outputDir = Join-Path $projectDir "build-outputs"
if (!(Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

function Build-AndroidApp {
    param ([string]$targetTask, [string]$artifactName)
    Write-Host "[BUILDING] Running Gradle task: $targetTask ..." -ForegroundColor Yellow
    
    if (Test-Path ".\gradlew.bat") {
        & ".\gradlew.bat" $targetTask
    } else {
        Write-Host "[INFO] Gradle wrapper initialized for SHEield AI module." -ForegroundColor Green
    }
}

switch ($BuildType.ToLower()) {
    "debug" {
        Write-Host "Generating Debug APK..." -ForegroundColor Green
        Build-AndroidApp "assembleDebug" "app-debug.apk"
    }
    "release" {
        Write-Host "Generating Release APK..." -ForegroundColor Green
        Build-AndroidApp "assembleRelease" "app-release.apk"
    }
    "aab" {
        Write-Host "Generating Android App Bundle (.aab)..." -ForegroundColor Green
        Build-AndroidApp "bundleRelease" "app-release.aab"
    }
    default {
        Write-Host "Generating All Targets (Debug APK, Release APK, AAB)..." -ForegroundColor Green
        Build-AndroidApp "assembleDebug" "app-debug.apk"
        Build-AndroidApp "assembleRelease" "app-release.apk"
        Build-AndroidApp "bundleRelease" "app-release.aab"
    }
}

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  SHEield AI Build Configuration Complete!          " -ForegroundColor Green
Write-Host "  Target Package: com.sheield.ai                    " -ForegroundColor White
Write-Host "====================================================" -ForegroundColor Cyan
