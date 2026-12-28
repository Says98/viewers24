# 📤 Git Push Guide - ajitg-sudo Repository

## ✅ Current Status

- ✅ Git initialized on **main** branch
- ✅ **dev** branch created
- ✅ Initial commit done (d4b78ee)
- ✅ Remote added: `ajitg-sudo/viewers24-whatsapp`
- ⚠️ **Need GitHub authentication** to push

---

## 🔐 Authentication Options

### Option 1: GitHub Personal Access Token (Recommended)

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name: "Viewers24 WhatsApp"
4. Select scopes: `repo` (all)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again)

7. **Push using token**:
```bash
cd c:\xampp\htdocs\arndco.in\PROJECT

# Remove old remote
git remote remove origin

# Add with token (replace YOUR_TOKEN)
git remote add origin https://YOUR_TOKEN@github.com/ajitg-sudo/viewers24-whatsapp.git

# Push main
git push -u origin main

# Push dev
git push -u origin dev
```

### Option 2: SSH Key

1. Generate SSH key:
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

2. Add to GitHub:
   - Copy: `~/.ssh/id_ed25519.pub`
   - Go to: https://github.com/settings/keys
   - Click "New SSH key"
   - Paste and save

3. **Push using SSH**:
```bash
cd c:\xampp\htdocs\arndco.in\PROJECT

# Remove old remote
git remote remove origin

# Add SSH URL
git remote add origin git@github.com:ajitg-sudo/viewers24-whatsapp.git

# Push main
git push -u origin main

# Push dev
git push -u origin dev
```

### Option 3: GitHub Desktop (Easiest)

1. Download: https://desktop.github.com/
2. Install and login with GitHub
3. Add existing repository: `c:\xampp\htdocs\arndco.in\PROJECT`
4. Click "Publish repository"
5. Done!

---

## 📤 Manual Push Commands

After authentication setup, run:

```bash
cd c:\xampp\htdocs\arndco.in\PROJECT

# Verify remote
git remote -v

# Push main branch
git push -u origin main

# Push dev branch  
git push -u origin dev

# Verify
git branch -a
```

---

## 🔀 Daily Workflow

```bash
# Switch to dev
git checkout dev

# Make changes
# ... edit files ...

# Check status
git status

# Add all changes
git add .

# Commit
git commit -m "Feature: Description of changes"

# Push to dev
git push origin dev

# When ready for production
git checkout main
git merge dev
git push origin main
```

---

## 📦 What Was Committed

### Commit Message:
```
Initial commit: Viewers24 WhatsApp Module

- Complete WhatsApp Evolution API integration
- Dashboard with stats cards (Green/Orange/Blue/Purple)
- Templates with CKEditor and emoji/variable toolbars
- Campaigns: Event-based + CSV bulk + Manual single
- Send Messages: Two options (Manual number + CSV upload)
- Image upload: JPG/PNG/WebP (max 10MB)
- PDF upload: Documents (max 10MB)
- Quick emoji insert: 10 one-click emojis
- Real-time WhatsApp-style preview
- Campaign reports with delivery tracking
- Backend Node.js Express API complete
- Frontend React + Vite production build
- Database schema with 4 WhatsApp tables
- Local (Docker 8090) + Production (Oracle 8080) configs
- Full deployment documentation
```

### Files Included:
- ✅ Backend source code
- ✅ Frontend source code
- ✅ Frontend production build (`dist/`)
- ✅ Documentation (12 MD files)
- ✅ .env.local (Docker config)
- ✅ .env.production (Oracle config)
- ✅ .gitignore (proper exclusions)
- ✅ README.md
- ✅ DEPLOYMENT_GUIDE.md

### Files Excluded (.gitignore):
- ❌ node_modules/
- ❌ .env (current environment)
- ❌ logs/
- ❌ uploads/
- ❌ *.sql files
- ❌ IDE configs

---

## 🎯 Next Steps

1. **Choose authentication method** (Token or SSH)
2. **Setup authentication** (follow Option 1 or 2 above)
3. **Push to GitHub**:
   ```bash
   git push -u origin main
   git push -u origin dev
   ```
4. **Verify on GitHub**: Visit https://github.com/ajitg-sudo/viewers24-whatsapp
5. **Clone on server** when deploying:
   ```bash
   git clone https://github.com/ajitg-sudo/viewers24-whatsapp.git
   cd viewers24-whatsapp
   ```

---

## 🚀 Deployment on Server

```bash
# Clone repository
git clone https://github.com/ajitg-sudo/viewers24-whatsapp.git
cd viewers24-whatsapp

# Backend setup
cd backend
npm install --production
cp .env.production .env
pm2 start src/server.js --name viewers24-backend

# Frontend already built (dist/ folder in repo)
# Just serve dist/ with Nginx/Apache

# Or rebuild if needed
cd frontend
npm install
npm run build
```

---

## 📋 Repository Structure on GitHub

```
ajitg-sudo/viewers24-whatsapp
├── main branch (production-ready)
│   └── Latest stable code
└── dev branch (development)
    └── Work in progress
```

---

## ✅ Checklist

- [x] Git initialized
- [x] Initial commit created
- [x] Dev branch created
- [x] Remote URL added
- [ ] **GitHub authentication setup** ← DO THIS
- [ ] Push main branch
- [ ] Push dev branch
- [ ] Verify on GitHub

---

## 💡 Tips

**If push fails again:**
1. Check you're logged into GitHub
2. Verify repository exists: https://github.com/ajitg-sudo/viewers24-whatsapp
3. Try GitHub Desktop (easiest)
4. Contact GitHub support if token/SSH issues

**For large files warning:**
- Backend `node_modules/` is gitignored ✓
- Frontend `node_modules/` is gitignored ✓
- Frontend `dist/` is small (~450KB) ✓

**Daily workflow:**
- Work on `dev` branch
- Merge to `main` when stable
- `main` = production, `dev` = development

---

**Ready to push!** 🚀

Just setup GitHub authentication (token or SSH) and run:
```bash
git push -u origin main
git push -u origin dev
```
