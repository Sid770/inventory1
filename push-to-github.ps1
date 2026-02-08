# Script to push code to GitHub
$ErrorActionPreference = "Stop"

Write-Host "🚀 Pushing code to GitHub..." -ForegroundColor Cyan

# Initialize git if not already done
if (-not (Test-Path ".git")) {
    Write-Host "Initializing git repository..." -ForegroundColor Yellow
    git init
}

# Add all files
Write-Host "Adding files..." -ForegroundColor Yellow
git add .

# Commit changes
Write-Host "Committing changes..." -ForegroundColor Yellow
git commit -m "Initial commit: Inventory & Asset Management System with Angular + .NET + world-class UI/UX"

# Add remote origin
Write-Host "Setting remote origin..." -ForegroundColor Yellow
git remote remove origin 2>$null
git remote add origin https://github.com/Sid770/inventory1.git

# Set branch to main
Write-Host "Setting branch to main..." -ForegroundColor Yellow
git branch -M main

# Push to GitHub
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
git push -u origin main --force

Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
Write-Host "Repository URL: https://github.com/Sid770/inventory1" -ForegroundColor Cyan
