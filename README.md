# 📱 Viewers24 WhatsApp Marketing Module

Complete WhatsApp messaging solution integrated with Evolution API for event organizing platform.

## ✨ Features

- 📊 **Dashboard** - Real-time statistics (connected numbers, campaigns, messages)
- 🔗 **Instance Management** - Connect WhatsApp via QR code scanning
- ✉️ **Templates** - Create reusable message templates with CKEditor
- 📤 **Send Messages** - Manual single messages OR bulk CSV campaigns
- 🎨 **Rich Media** - Upload images (JPG/PNG/WebP) and PDFs
- 😊 **Quick Emojis** - 10 one-click emoji inserts
- 👁️ **Live Preview** - See WhatsApp-style message preview
- 📈 **Campaign Reports** - Track delivery status per recipient
- 🎯 **Event-Based** - Send to users interested in specific events

## 🚀 Quick Start

### Local Development

```bash
# Backend
cd backend
npm install
cp .env.local .env
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

Access: http://localhost:5173/admin/whatsapp

### Production Build

```bash
cd frontend
npm run build
```

Outputs to `frontend/dist/`

## 📂 Project Structure

```
PROJECT/
├── backend/          # Node.js Express API
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── utils/
│   ├── .env.local         # Local config (Docker)
│   ├── .env.production    # Production config (Oracle Cloud)
│   └── package.json
├── frontend/         # React + Vite
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/
│   │   └── context/
│   ├── dist/              # Production build
│   └── package.json
├── DEPLOYMENT_GUIDE.md    # Full deployment instructions
└── README.md              # This file
```

## 🔧 Configuration

### Environment Files

**Local (Docker)**: `.env.local`
- Evolution API: `http://localhost:8090`

**Production (Oracle Cloud)**: `.env.production`
- Evolution API: `http://152.67.7.174:8080`

Copy the appropriate file to `.env` before running.

## 📱 Usage

### 1. Connect WhatsApp
- Go to **Instances** tab
- Create new instance
- Scan QR code with WhatsApp app
- Wait for "Connected" status

### 2. Create Templates
- Go to **Templates** tab
- Use CKEditor to design message
- Upload optional image
- Save template

### 3. Send Messages

**Option A: Manual Single Message**
- Go to **Send Messages** tab → "Single Message"
- Enter phone number (10 digits)
- Choose template or type custom
- Add emojis 😊🎉❤️
- Upload image/PDF (optional)
- Send!

**Option B: Bulk CSV Campaign**
- Go to **Send Messages** tab → "Bulk CSV"
- Upload CSV with `phone,consent,name`
- Confirm opt-in consent
- Queue campaign

**Option C: Event-Based Campaign**
- Go to **Campaigns** tab
- Select event
- Choose template
- Send to all interested users

### 4. Track Results
- Go to **Campaigns** tab
- Click "View" on any campaign
- See delivery status per recipient

## 🛠️ Tech Stack

### Backend
- Node.js + Express
- MySQL (user_form_db)
- Evolution API (WhatsApp)
- Cloudinary (media storage)
- Multer (file uploads)

### Frontend
- React 18
- Vite
- React Router
- Lucide React (icons)
- CKEditor 5
- Axios

## 📊 Database Tables

- `viewer24_whatsapp_instances` - Connected WhatsApp numbers
- `viewer24_whatsapp_templates` - Message templates
- `viewer24_whatsapp_campaigns` - Campaigns
- `viewer24_whatsapp_campaign_recipients` - Delivery tracking
- `events` - Event data
- `interested_users` - User interests

## 🔀 Git Workflow

```bash
# Development
git checkout dev
git add .
git commit -m "Feature: Description"
git push origin dev

# Production
git checkout main
git merge dev
git push origin main
```

## 🐛 Troubleshooting

**Message send failed?**
- Check Evolution API URL in `.env`
- Ensure WhatsApp instance connected
- Verify phone number format (10 digits)

**Image upload error?**
- Use JPG/PNG/WebP/PDF only
- Max 10MB file size
- Check Cloudinary credentials

**CORS error?**
- Frontend and backend must match CORS config
- Check `cors` middleware in backend

## 📞 API Endpoints

- `GET /api/whatsapp/instances` - List instances
- `POST /api/whatsapp/instances` - Create instance
- `GET /api/whatsapp/templates` - List templates
- `POST /api/whatsapp/campaigns` - Create campaign
- `POST /api/whatsapp/media` - Upload image
- `GET /api/whatsapp/events` - List events

Full API docs: See `backend/src/routes/whatsappRoutes.js`

## ✅ Features Checklist

- [x] Dashboard with stats
- [x] QR code WhatsApp connection
- [x] Template management (CKEditor)
- [x] Manual message send
- [x] Bulk CSV campaigns
- [x] Event-based campaigns
- [x] Image upload (JPG/PNG/WebP)
- [x] PDF upload
- [x] Quick emoji insert (10 emojis)
- [x] Real-time preview
- [x] Campaign reports
- [x] Delivery tracking

## 📄 License

Proprietary - Viewers24 Event Platform

## 👥 Credits

Built for Viewers24 event organizing platform with Evolution API integration.

---

**Test Phone**: 9820595029  
**Evolution API**: http://152.67.7.174:8080 (Production)  
**Repository**: ajitg-sudo/viewers24-whatsapp

🎉 **Ready to send WhatsApp messages!**
