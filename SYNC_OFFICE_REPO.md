# Sync Office Repository (ajitg-sudo/viewers24)

## 🔄 Current Setup

- ✅ **Says98/viewers24**: Personal repository (full push access)
- ⚠️ **ajitg-sudo/viewers24**: Office repository (imported, needs manual sync)

## Problem

Git push to `office` remote fails with 403 because:
- Local git credentials are for **Says98** account
- ajitg-sudo repository requires ajitg-sudo authentication

## Solution Options

### Option A: GitHub Web UI Sync (Easiest - 1 Minute)

1. **Login to GitHub as ajitg-sudo**
2. **Go to**: https://github.com/ajitg-sudo/viewers24
3. **Click "Sync fork"** button (top right)
4. If not showing, follow these steps:
   - Go to: https://github.com/ajitg-sudo/viewers24/compare/main...Says98:viewers24:main
   - Click **"Create pull request"**
   - Title: "Sync from Says98/viewers24"
   - Click **"Create pull request"**
   - Click **"Merge pull request"**
   - Click **"Confirm merge"**

✅ **Done!** Office repo synced with latest changes.

---

### Option B: Manual Import/Sync (Alternative)

If the repository wasn't forked, use GitHub Import:

1. **Go to**: https://github.com/new/import
2. **Old repository URL**: `https://github.com/Says98/viewers24`
3. **Owner**: ajitg-sudo
4. **Repository name**: viewers24
5. **Privacy**: Public
6. Click **"Begin import"**

This will overwrite ajitg-sudo/viewers24 with latest Says98 code.

---

### Option C: Automated Sync with GitHub Actions (Future Setup)

Create `.github/workflows/sync.yml` in Says98/viewers24:

```yaml
name: Sync to Office Repository

on:
  push:
    branches: [main, dev]

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - name: Push to office repository
        env:
          OFFICE_TOKEN: ${{ secrets.OFFICE_GITHUB_TOKEN }}
        run: |
          git remote add office https://$OFFICE_TOKEN@github.com/ajitg-sudo/viewers24.git
          git push office main
          git push office dev
```

Then add `OFFICE_GITHUB_TOKEN` secret in Says98/viewers24 repository settings.

---

## Daily Workflow (Until Auto-Sync Setup)

### For Now (Manual Sync)

1. **Work locally and push to Says98**:
   ```powershell
   cd c:\xampp\htdocs\arndco.in\PROJECT
   
   git add .
   git commit -m "Your changes"
   git push origin main    # Push to Says98
   ```

2. **Sync to ajitg-sudo manually** (once a day or when needed):
   - Login to GitHub as ajitg-sudo
   - Go to: https://github.com/ajitg-sudo/viewers24/compare/main...Says98:viewers24:main
   - Create and merge pull request

---

## Verification

After syncing, check both repositories have same commits:

- Says98: https://github.com/Says98/viewers24/commits/main
- Office: https://github.com/ajitg-sudo/viewers24/commits/main

Latest commit should match.

---

## Latest Changes Pushed (Today)

**Commit**: `11f9b3c`  
**Message**: "Fix: Use arndco.in Evolution API (https://arndco.in/waapi) instead of Oracle Cloud for production"

**Files changed**:
- `backend/.env.production` - Updated Evolution API URL
- `DEPLOY_TO_LIVE.md` - New deployment guide

✅ **Says98/viewers24**: Updated  
⏳ **ajitg-sudo/viewers24**: Needs manual sync

---

## Quick Sync Commands (If You Have ajitg-sudo PAT)

If you have a Personal Access Token for ajitg-sudo:

```powershell
cd c:\xampp\htdocs\arndco.in\PROJECT

# Update office remote with token
git remote set-url office https://ajitg-sudo:YOUR_TOKEN@github.com/ajitg-sudo/viewers24.git

# Push to office
git push office main
git push office dev
```

Replace `YOUR_TOKEN` with ajitg-sudo's Personal Access Token.

---

## Summary

For now:
1. ✅ Always push to **Says98** (this works automatically)
2. ⚠️ Manually sync to **ajitg-sudo** via GitHub web UI when needed
3. 🔮 Future: Set up GitHub Actions for automatic sync

---

**Current Status**: Says98 repository up to date, office needs manual sync.
