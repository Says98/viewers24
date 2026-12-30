# Deploy Viewers24 to Live Server (iis.net.in)

## 🚨 IMPORTANT FIX APPLIED

**Problem**: Instance creation failing with 502 Bad Gateway
**Cause**: Backend trying to reach `http://152.67.7.174:8080` (Oracle Cloud - not running)
**Solution**: Changed to use `https://arndco.in/waapi` (working Evolution API)

---

## ✅ Files Updated

### `.env.production` (Backend)
```env
# OLD (Oracle Cloud - Not Working):
EVOLUTION_API_URL=http://152.67.7.174:8080

# NEW (arndco.in cPanel - Working):
EVOLUTION_API_URL=https://arndco.in/waapi
EVOLUTION_API_KEY=arnDco_WhatsApp_2026_SuperSecret
```

---

## 📋 Deployment Steps

### Step 1: Commit Changes

```powershell
cd c:\xampp\htdocs\arndco.in\PROJECT

# Stage updated files
git add backend/.env.production backend/.env backend/.env.local

# Commit
git commit -m "Fix: Use arndco.in Evolution API instead of Oracle Cloud"

# Push to both repositories
.\push-both.ps1
```

---

### Step 2: Upload to Live Server

Upload these files to **iis.net.in** server:

#### Upload Backend
```
Local: c:\xampp\htdocs\arndco.in\PROJECT\backend\
Remote: /home/username/viewers-24/backend/
```

**Important files to upload:**
- `backend/.env` → Should use production values on server
- `backend/src/**` → All source code
- `backend/package.json`
- `backend/package-lock.json`

#### Upload Frontend (Production Build)
```
Local: c:\xampp\htdocs\arndco.in\PROJECT\frontend\dist\
Remote: /home/username/public_html/viewers24.com/
```

---

### Step 3: Configure Environment on Server

SSH into iis.net.in and edit `.env` file:

```bash
cd /home/username/viewers-24/backend
nano .env
```

**Use these production values:**

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=viewers24_db
DB_PORT=3306
NODE_ENV=production

ADMIN_USERNAME=admin
ADMIN_PASSWORD=123Adm!n@
JWT_SECRET=user_form_admin_super_secret_jwt_key_2026

MAX_THUMBNAIL_SIZE_BYTES=5242880
MAX_ARTIST_IMAGE_SIZE_BYTES=3145728

CLOUDINARY_CLOUD_NAME=das1moncr
CLOUDINARY_API_KEY=956177659329543
CLOUDINARY_API_SECRET=w1MyqL7bUH4HjfpTdTs4m6_3aec
CLOUDINARY_THUMBNAIL_FOLDER=viewer24/events/thumbnails
CLOUDINARY_ARTIST_FOLDER=viewer24/events/artists

# ⭐ KEY FIX: Use arndco.in Evolution API
EVOLUTION_API_URL=https://arndco.in/waapi
EVOLUTION_API_KEY=arnDco_WhatsApp_2026_SuperSecret
```

Save with: `Ctrl+X` → `Y` → `Enter`

---

### Step 4: Install Dependencies & Restart

```bash
cd /home/username/viewers-24/backend

# Install dependencies (if not done yet)
npm install --production

# Restart Node.js application
pm2 restart viewers24-backend

# Or if using cPanel Node.js app:
# 1. Go to cPanel → Setup Node.js App
# 2. Click "Restart" button for viewers-24 app
```

---

### Step 5: Update Database

Import SQL files if not done yet:

```bash
mysql -u your_db_user -p viewers24_db < INSERT_VIEWERS24_DATA.sql
mysql -u your_db_user -p viewers24_db < INSERT_TEMPLATES_ONLY.sql
```

Or via phpMyAdmin:
1. Login to phpMyAdmin
2. Select `viewers24_db` database
3. Go to "Import" tab
4. Upload SQL files

---

### Step 6: Verify Evolution API Connection

Test from server terminal:

```bash
curl -X GET https://arndco.in/waapi/instance/fetchInstances \
  -H "apikey: arnDco_WhatsApp_2026_SuperSecret"
```

Expected response: JSON with instances list

---

### Step 7: Test Instance Creation

1. Open browser: **https://viewers24.com/admin/whatsapp**
2. Login with admin credentials
3. Go to **"Instances"** tab
4. Enter instance name: `viewers24`
5. Click **"Create Instance"**

Expected result:
- ✅ Success message
- ✅ QR code appears
- ✅ No 502 error

---

## 🔧 Troubleshooting

### Still Getting 502 Error?

#### Check 1: Backend is Running
```bash
pm2 status
# Or
curl http://localhost:5000/health
```

#### Check 2: Evolution API Reachable
```bash
curl https://arndco.in/waapi/instance/fetchInstances \
  -H "apikey: arnDco_WhatsApp_2026_SuperSecret"
```

#### Check 3: Backend Logs
```bash
pm2 logs viewers24-backend

# Or check log files:
tail -f /home/username/viewers-24/backend/logs/error.log
```

#### Check 4: CORS Headers
Make sure backend CORS allows `https://viewers24.com`:

**backend/src/index.js** should have:
```javascript
app.use(cors({
  origin: ['https://viewers24.com', 'http://localhost:5173'],
  credentials: true
}));
```

---

### Invalid Regex Pattern Error?

This error comes from Evolution API when instance name has special characters.

**Fix**: Only use alphanumeric characters and underscores in instance names.

✅ Good: `viewers24`, `test_instance`, `instance1`  
❌ Bad: `test-instance`, `test@123`, `instance.name`

---

## 📊 Backend Routes

After deployment, these endpoints should work:

### Health Check
```
GET https://iis.net.in/viewers-24/api/health
```

### Authentication
```
POST https://iis.net.in/viewers-24/api/auth/login
Body: { "username": "admin", "password": "123Adm!n@" }
```

### WhatsApp Routes
```
GET  https://iis.net.in/viewers-24/api/whatsapp/instances
POST https://iis.net.in/viewers-24/api/whatsapp/instances
GET  https://iis.net.in/viewers-24/api/whatsapp/templates
GET  https://iis.net.in/viewers-24/api/whatsapp/events
GET  https://iis.net.in/viewers-24/api/whatsapp/campaigns
```

All require `Authorization: Bearer <token>` header.

---

## 🌐 URLs After Deployment

- **Frontend**: https://viewers24.com
- **Backend API**: https://iis.net.in/viewers-24/api
- **Evolution API**: https://arndco.in/waapi
- **WhatsApp Admin**: https://viewers24.com/admin/whatsapp

---

## 📝 Configuration Summary

### Local Development (.env)
- Evolution API: `http://localhost:8080` (Docker container on port 8090 mapped to 8080)
- Database: Local MySQL

### Production (Live Server)
- Evolution API: **`https://arndco.in/waapi`** ⭐ (arndco.in cPanel)
- Database: Remote MySQL on iis.net.in
- Frontend: https://viewers24.com (served from `/public_html/viewers24.com/`)
- Backend: https://iis.net.in/viewers-24/api (Node.js app)

---

## ✅ Checklist Before Going Live

- [ ] Backend `.env` has `EVOLUTION_API_URL=https://arndco.in/waapi`
- [ ] Database imported (events, templates, settings)
- [ ] Backend dependencies installed (`npm install --production`)
- [ ] Backend application restarted
- [ ] Frontend production build uploaded to domain root
- [ ] CORS allows `https://viewers24.com`
- [ ] Admin login working
- [ ] Test instance creation successful
- [ ] Test message sending successful

---

## 🚀 Next Steps After Deployment

1. **Test all features**:
   - Instance creation
   - QR code scanning
   - Template management
   - Campaign creation
   - Message sending

2. **Monitor logs**:
   ```bash
   pm2 logs viewers24-backend --lines 50
   ```

3. **Set up monitoring**:
   - Backend uptime monitoring
   - Error alerting
   - Database backups

4. **Documentation**:
   - Share admin credentials with team
   - Document API endpoints
   - Create user guide

---

## 📞 Support

If issues persist:
1. Check Evolution API status: https://arndco.in/waapi
2. Review backend logs
3. Verify database connection
4. Test API endpoints manually with Postman
5. Check CORS configuration

---

**Deployment completed! 🎉**
