# PetroTrack — Repo Setup Script (PowerShell)
# Run this once from inside the petrotrack/ folder after cloning or creating the repo
# Usage: .\setup-repo.ps1

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  PetroTrack — Repo Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Init git if not already ──────────────────────────────
if (-not (Test-Path ".git")) {
    git init
    Write-Host "[OK] Git initialised" -ForegroundColor Green
} else {
    Write-Host "[OK] Git already initialised" -ForegroundColor Green
}

# ── Step 2: Initial commit ────────────────────────────────────────
git add .
git commit -m "chore: initial project scaffold — PetroTrack"
Write-Host "[OK] Initial commit created" -ForegroundColor Green

# ── Step 3: Add GitHub remote ─────────────────────────────────────
Write-Host ""
$githubUrl = Read-Host "https://github.com/yasrizalhakim/petrotrack.git"
git remote add origin $githubUrl
git branch -M main
git push -u origin main
Write-Host "[OK] Pushed to GitHub" -ForegroundColor Green

# ── Step 4: Add Azure DevOps as a second remote ───────────────────
Write-Host "Skipping Azure for now, we'll add it as a second remote after we have the initial commit on GitHub." -ForegroundColor Yellow
# Write-Host ""
# Write-Host "Now add Azure DevOps remote (the mirror)." -ForegroundColor Yellow
# Write-Host "Go to Azure DevOps > your project > Repos > Clone > copy the HTTPS URL" -ForegroundColor Yellow
# Write-Host ""
# $azureUrl = Read-Host "Enter your Azure Repos HTTPS URL (e.g. https://YOUR-ORG@dev.azure.com/YOUR-ORG/petrotrack/_git/petrotrack)"
# git remote add azure $azureUrl
# git push azure main
# Write-Host "[OK] Pushed to Azure Repos" -ForegroundColor Green

# ── Step 5: Copy env file ─────────────────────────────────────────
if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "[OK] backend\.env created — open it and fill in your values" -ForegroundColor Green
} else {
    Write-Host "[SKIP] backend\.env already exists" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  All done! Next steps:" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  1. Fill in backend\.env with your secrets"
Write-Host "  2. Run: docker compose up --build"
Write-Host "  3. In a new terminal: cd mobile && npm install && npx expo start"
Write-Host "  4. In Azure DevOps, create a Pipeline pointing to azure-pipelines.yml"
Write-Host "  5. Add a Service Connection named 'DockerHubServiceConnection' in Azure DevOps"
Write-Host ""
Write-Host "To push to BOTH remotes at once in future, run:" -ForegroundColor Yellow
Write-Host "  git push origin main; git push azure main" -ForegroundColor White
Write-Host ""
