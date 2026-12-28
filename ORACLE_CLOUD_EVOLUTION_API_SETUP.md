# 🌐 ORACLE CLOUD EVOLUTION API - PUBLIC ACCESS SETUP

## 🎯 CURRENT SITUATION:

Your Evolution API is running on **Oracle Cloud Free Tier** with:
- **API Key:** `arnDco_WhatsApp_2026_SuperSecret`
- **Port:** 8090
- **Current .env:** `EVOLUTION_API_URL=http://127.0.0.1:8090` ❌ (localhost only)

**Problem:** Localhost URL শুধু local development e কাজ করে. Production e Oracle Cloud public URL lagbe.

---

## ✅ OPTION 1: Direct Public IP Access (Quickest)

### Step 1: Get Oracle Cloud Public IP
```bash
# SSH into Oracle Cloud instance:
ssh username@<your-oracle-instance>

# Get public IP:
curl ifconfig.me
# OR
ip addr show | grep inet
```

### Step 2: Open Firewall Port 8090
```bash
# Oracle Cloud firewall (iptables):
sudo iptables -I INPUT -p tcp --dport 8090 -j ACCEPT
sudo netfilter-persistent save

# OR Oracle Cloud Security List:
# 1. Go to Oracle Cloud Console
# 2. Networking → Virtual Cloud Networks
# 3. Select your VCN → Security Lists
# 4. Add Ingress Rule:
#    - Source: 0.0.0.0/0
#    - Protocol: TCP
#    - Port: 8090
```

### Step 3: Update `.env`
```env
# Replace in: c:\xampp\htdocs\arndco.in\PROJECT\backend\.env
EVOLUTION_API_URL=http://<oracle-public-ip>:8090

# Example:
EVOLUTION_API_URL=http://150.136.123.45:8090
```

### Step 4: Test
```bash
# From your local machine:
curl http://<oracle-public-ip>:8090

# Should return Evolution API response (not timeout)
```

---

## ✅ OPTION 2: Domain with Reverse Proxy (Best for Production)

### Setup Nginx Reverse Proxy:

#### 1. Install Nginx on Oracle Cloud:
```bash
ssh username@<oracle-instance>
sudo apt update
sudo apt install nginx -y
```

#### 2. Create Nginx Config:
```bash
sudo nano /etc/nginx/sites-available/wa.arndco.in
```

**Paste:**
```nginx
server {
    listen 80;
    server_name wa.arndco.in;

    location / {
        proxy_pass http://localhost:8090;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### 3. Enable Site:
```bash
sudo ln -s /etc/nginx/sites-available/wa.arndco.in /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. Add DNS Record:
- Go to your domain registrar (Namecheap, GoDaddy, etc.)
- Add A record:
  - **Name:** `wa`
  - **Type:** A
  - **Value:** `<oracle-public-ip>`
  - **TTL:** 300

#### 5. (Optional) Add SSL:
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d wa.arndco.in
```

#### 6. Update `.env`:
```env
EVOLUTION_API_URL=https://wa.arndco.in
```

---

## ✅ OPTION 3: SSH Tunnel (Development Only)

**Use this if you can't open firewall:**

### On Your Local Machine:
```bash
# Keep this running in a terminal:
ssh -L 8090:localhost:8090 username@<oracle-ip>

# Now Evolution API accessible at:
# http://localhost:8090
```

**`.env` stays:** `EVOLUTION_API_URL=http://127.0.0.1:8090`

**Problem:** SSH tunnel must stay open. Not for production.

---

## 🔍 VERIFY EVOLUTION API ACCESS:

### Test 1: From Oracle Cloud (SSH):
```bash
ssh username@<oracle-instance>
curl http://localhost:8090
```
✅ **Should return:** JSON response from Evolution API

### Test 2: From Local Machine:
```bash
curl http://<oracle-public-ip>:8090
# OR
curl https://wa.arndco.in
```
✅ **Should return:** Same JSON response

### Test 3: Browser:
Open: `http://<oracle-public-ip>:8090` or `https://wa.arndco.in`
✅ **Should show:** Evolution API interface or JSON response

---

## 🚨 TROUBLESHOOTING:

### Problem: "Connection refused"
**Fix:** Evolution API not running
```bash
ssh username@<oracle-instance>
# Check if running:
sudo systemctl status evolution-api
# OR
pm2 list
# OR
docker ps | grep evolution
```

### Problem: "Connection timeout"
**Fix:** Firewall blocking port 8090
```bash
# Check iptables:
sudo iptables -L -n | grep 8090

# Check Oracle Security List (see Step 2 above)
```

### Problem: "API key invalid"
**Fix:** `.env` API key doesn't match Oracle Cloud
```bash
# On Oracle Cloud:
cat /path/to/evolution-api/.env | grep API_KEY

# Should match:
EVOLUTION_API_KEY="arnDco_WhatsApp_2026_SuperSecret"
```

---

## 📝 RECOMMENDED SETUP:

**For Testing (Quick):** Use Option 1 (Direct Public IP)
**For Production:** Use Option 2 (Domain + Nginx + SSL)

---

## ✅ AFTER SETUP:

1. Update `.env` with public URL
2. Restart backend: `npm run dev`
3. Test in admin panel:
   - Go to: http://localhost:5173/admin/whatsapp
   - Click "Create Instance"
   - QR code should appear
   - Scan with WhatsApp
   - Status should change to "open" or "connected"

---

## 🎉 FINAL CHECKLIST:

- [ ] Get Oracle Cloud public IP
- [ ] Open firewall port 8090
- [ ] Test: `curl http://<public-ip>:8090`
- [ ] Update `.env`: `EVOLUTION_API_URL=http://<public-ip>:8090`
- [ ] Restart backend: `npm run dev`
- [ ] Test in admin panel: Create instance → Scan QR
- [ ] Send test message

---

**Once done, full WhatsApp system working! 🚀**

**Tumi Oracle Cloud public IP dao, ami .env update kore debe!**
