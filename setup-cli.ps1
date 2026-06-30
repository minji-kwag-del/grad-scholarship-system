# GitHub CLI & Vercel CLI 설치 및 로그인 스크립트 (Windows)

Write-Host "=== GitHub CLI 설치 ===" -ForegroundColor Cyan
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    winget install --id GitHub.cli -e --source winget
    if ($?) {
        Write-Host "GitHub CLI 설치 완료" -ForegroundColor Green
    }
} else {
    Write-Host "GitHub CLI 이미 설치됨" -ForegroundColor Yellow
}

Write-Host "=== Vercel CLI 설치 ===" -ForegroundColor Cyan
if (-not (Get-Command vercel -ErrorAction SilentlyContinue)) {
    npm install -g vercel
    if ($?) {
        Write-Host "Vercel CLI 설치 완료" -ForegroundColor Green
    }
} else {
    Write-Host "Vercel CLI 이미 설치됨" -ForegroundColor Yellow
}

Write-Host "=== GitHub 로그인 ===" -ForegroundColor Cyan
gh auth login

Write-Host "=== Vercel 로그인 ===" -ForegroundColor Cyan
vercel login

Write-Host "=== 완료 ===" -ForegroundColor Green
