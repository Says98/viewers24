# 🚀 Viewers24 WhatsApp Module - Deployment Guide

## 📦 Project Structure

```
PROJECT/
├── backend/              # Node.js Express API
│   ├── src/
│   ├── .env              # Current env (gitignored)
│   ├── .env.local        # For local testing (Docker)
│   ├── .env.production   # For live server (Oracle Cloud)
│   └── package.json
├── frontend/             # React + Vite
│   ├── src/
│   ├── dist/            # Production build
│   └── package.json
└── README.md
```

---

## 🔧 Environment Setup

### Local Development (Docker Evolution API)
Use `.env.local` → Copy to `.env`:
```bash
cp backend/.env.local backend/.env
```

Evolution API: `http://localhost:8090`

### Production Deployment (Oracle Cloud)
Use `.env.production` → Copy to `.env`:
```bash
cp backend/.env.production backend/.env
```

Evolution API: `http://152.67.7.174:8080`

---

## 📱 Local Testing (Docker)

### 1. Start Docker Evolution API
```bash
docker ps  # Check if evolution-api is running
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.local .env
npm run dev
```

Runs on: `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Runs on: `http://localhost:5173`

### 4. Test Send Message
- Go to: http://localhost:5173/admin/whatsapp
- Send Messages tab
- Enter: 9820595029
- Upload image (JPG/PNG/WebP)
- Add emoji: 🎉
- Send!

---

## 🌐 Production Deployment

### 1. Build Frontend
```bash
cd frontend
npm run build
```

Creates `dist/` folder with optimized production files.

### 2. Backend Setup on Server
```bash
cd backend
npm install --production
cp .env.production .env

# Install PM2 for process management
npm install -g pm2

# Start backend
pm2 start src/server.js --name viewers24-backend
pm2 save
pm2 startup
```

### 3. Serve Frontend

**Option A: Serve `dist/` with Nginx/Apache**
```nginx
server {
    listen 80;
    server_name viewers24.com;
    
    # Frontend
    location / {
        root /path/to/PROJECT/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Option B: Node.js serves both**
Backend can serve `dist/` as static files (already configured).

---

## 🔀 Git Workflow

### Branch Structure
- `main` - Production-ready code
- `dev` - Development branch

### Initial Setup
```bash
cd PROJECT

# Initialize git (already done)
git init

# Add remote (ajitg-sudo repository)
git remote add origin https://github.com/ajitg-sudo/viewers24-whatsapp.git

# Create dev branch
git checkout -b dev

# Add all files
git add .

# Commit
git commit -m "Initial commit: Viewers24 WhatsApp Module

- Complete WhatsApp Evolution API integration
- Dashboard with stats cards
- Templates with CKEditor
- Campaigns (Event-based + CSV)
- Send Messages (Manual + Bulk)
- Image/PDF upload support
- Emoji quick insert
- Real-time preview
- Backend API complete
- Frontend React app built"

# Push to dev
git push -u origin dev

# Merge to main
git checkout main
git merge dev
git push -u origin main
```

### Daily Workflow
```bash
# Work on dev branch
git checkout dev

# Make changes
git add .
git commit -m "Feature: Description"
git push origin dev

# When ready for production
git checkout main
git merge dev
git push origin main
```

---

## 📝 Configuration Files

### Backend .env Variables

| Variable | Local (Docker) | Production (Oracle) |
|----------|---------------|---------------------|
| `EVOLUTION_API_URL` | http://localhost:8090 | http://152.67.7.174:8080 |
| `EVOLUTION_API_KEY` | arnDco_WhatsApp_2026_SuperSecret | (same) |
| `DB_HOST` | localhost | localhost |
| `NODE_ENV` | development | production |

### Image Upload Support
- **Formats**: WebP, JPG, JPEG, PNG
- **Max Size**: 10MB
- **Storage**: Cloudinary

### PDF Upload Support
- **Format**: PDF
- **Max Size**: 10MB

---

## ✅ Testing Checklist

### Local (Before Git Push)
- [ ] Backend starts without errors
- [ ] Frontend builds successfully (`npm run build`)
- [ ] Can connect WhatsApp instance (QR scan)
- [ ] Can create templates with images
- [ ] Can send manual message
- [ ] Can upload CSV for bulk
- [ ] Dashboard stats load
- [ ] All 5 tabs work

### Production (After Deployment)
- [ ] Backend API responds (`/api/health`)
- [ ] Frontend loads
- [ ] Admin login works
- [ ] Evolution API connected (8080)
- [ ] Can send test message
- [ ] Database connected
- [ ] Cloudinary uploads work

---

## 🐛 Troubleshooting

### "Not Found" error when sending
**Cause**: Evolution API URL wrong
**Fix**: Check `.env` - Use `localhost:8090` for local, `152.67.7.174:8080` for production

### Image upload 400 error
**Cause**: Wrong file format or middleware issue
**Fix**: Upload only WebP/JPG/PNG/PDF, max 10MB

### CORS error
**Cause**: Frontend and backend on different domains
**Fix**: Configure CORS in backend `server.js`

### Message send failed
**Cause**: WhatsApp instance not connected
**Fix**: Go to Instances tab, scan QR code, wait for "Connected" status

---

## 📊 Database Schema

### Tables Created
- `viewer24_whatsapp_instances` - WhatsApp connections
- `viewer24_whatsapp_templates` - Message templates
- `viewer24_whatsapp_campaigns` - Campaigns
- `viewer24_whatsapp_campaign_recipients` - Recipients
- `events` - Event data
- `event_interests` / `interested_users` - User interests

---

## 🔒 Security Notes

- `.env` files are gitignored
- API keys should be rotated periodically
- Database credentials secure
- WhatsApp API key is in .env
- Admin password hashed in database

---

## 📦 Dependencies

### Backend
- express
- mysql2
- multer
- axios
- dotenv
- cloudinary
- cors
- bcryptjs
- jsonwebtoken

### Frontend
- react
- react-router-dom
- vite
- lucide-react
- ckeditor
- axios

---

## 🎯 Features Complete

✅ Dashboard with live stats
✅ WhatsApp instance management (QR scan)
✅ Template creation with CKEditor
✅ Image/PDF upload
✅ Emoji quick insert (10 emojis)
✅ Manual single message send
✅ Bulk CSV campaign
✅ Event-based campaigns
✅ Real-time preview
✅ Campaign history & reports
✅ Evolution API integration (port 8080 & 8090)

---

## 🚀 Quick Start Commands

```bash
# Local Development
cd backend && npm install && cp .env.local .env && npm run dev
cd frontend && npm install && npm run dev

# Build for Production
cd frontend && npm run build

# Deploy to Server
cd backend && cp .env.production .env && pm2 start src/server.js

# Git Push
git checkout dev
git add .
git commit -m "Update: Description"
git push origin dev
```

---

## 📞 Support

Evolution API running on:
- **Local**: localhost:8090 (Docker)
- **Production**: 152.67.7.174:8080 (Oracle Cloud)

Test Phone: **9820595029**

---

**Ready to deploy!** 🎉
