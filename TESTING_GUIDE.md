# 🧪 VIEWERS24 WhatsApp Module - Complete Testing Guide

## 📋 Pre-Testing Checklist

Before starting tests, make sure:

- [x] Evolution API running on Oracle Cloud (http://152.67.7.174:8080)
- [x] Database `user_form_db` exists
- [x] Sample data inserted (run INSERT_SAMPLE_DATA.sql)
- [ ] Backend server started (port 5000)
- [ ] Frontend server started (port 5173)
- [ ] Mobile phone with WhatsApp installed

---

## 🚀 STEP-BY-STEP TESTING PROCEDURE

### STEP 1: Insert Sample Data

```bash
# Open MySQL/phpMyAdmin or command line
mysql -u root -p

# Run sample data script
source c:/xampp/htdocs/arndco.in/PROJECT/INSERT_SAMPLE_DATA.sql

# OR in phpMyAdmin:
# 1. Select database: user_form_db
# 2. Click "Import" tab
# 3. Choose file: INSERT_SAMPLE_DATA.sql
# 4. Click "Go"
```

**Expected Result:**
- ✅ 5 events inserted
- ✅ 9 interested users added
- ✅ 6 WhatsApp templates created

---

### STEP 2: Start Backend Server

```bash
# Terminal 1
cd c:\xampp\htdocs\arndco.in\PROJECT\backend
npm run dev
```

**Expected Output:**
```
✓ Server running on port 5000
✓ Connected to MySQL database: user_form_db
✓ Evolution API configured: http://152.67.7.174:8080
```

**Common Errors:**

#### Error: `ECONNREFUSED mysql`
**Solution:** Start XAMPP MySQL service

#### Error: `Cannot find module 'axios'`
**Solution:** 
```bash
cd c:\xampp\htdocs\arndco.in\PROJECT\backend
npm install
```

#### Error: `Port 5000 already in use`
**Solution:** 
```bash
# Find and kill process
netstat -ano | findstr :5000
taskkill /PID <process_id> /F
```

---

### STEP 3: Start Frontend Server

```bash
# Terminal 2
cd c:\xampp\htdocs\arndco.in\PROJECT\frontend
npm run dev
```

**Expected Output:**
```
  VITE v4.x.x  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

### STEP 4: Login to Admin Panel

1. **Open Browser:** http://localhost:5173/admin/login
2. **Credentials:**
   - Username: `admin`
   - Password: `123Adm!n@`
3. **Click "Login"**

**Expected:**
- ✅ Redirects to `/admin/dashboard`
- ✅ Shows "Welcome admin" message
- ✅ Navigation menu visible

---

### STEP 5: Access WhatsApp Module

1. **Click "WhatsApp" in sidebar** OR navigate to: http://localhost:5173/admin/whatsapp
2. **Wait for page load**

**Expected:**
- ✅ 3 tabs visible: Instances, Templates, Campaigns
- ✅ No 502/503 errors in console
- ✅ "Refresh" button works

**If you see 502 error:**
- Backend not running! Go back to Step 2

---

### STEP 6: Create WhatsApp Instance

#### 6.1 Create Instance
1. **Tab:** Instances
2. **Input field:** Enter name: `viewers24-test`
3. **Click:** "Create instance" button

**Expected:**
- ✅ Loading spinner shows
- ✅ New instance card appears
- ✅ QR code displays
- ✅ Status shows "close" or "connecting"

**If fails:**
- Check console for errors
- Verify Evolution API URL in backend/.env
- Test Evolution API: `curl http://152.67.7.174:8080/instance/fetchInstances`

#### 6.2 Scan QR Code
1. **Open WhatsApp** on your mobile
2. **Menu** → **Linked Devices** → **Link a Device**
3. **Scan QR code** from screen

**Expected:**
- ✅ WhatsApp shows "Linking..." message
- ✅ Instance status changes to "open" or "connected"
- ✅ QR code disappears
- ✅ Instance card shows green "Open" badge

#### 6.3 Verify Connection
1. **Click:** "Check status" button on instance card

**Expected:**
- ✅ Status: "open" or "connected"
- ✅ Toast notification: "Connected"

---

### STEP 7: Create Message Templates

#### 7.1 Navigate to Templates Tab
1. **Click:** "Templates" tab

**Expected:**
- ✅ Left side: Template editor form
- ✅ Right side: Saved templates list (6 templates from sample data)

#### 7.2 Create New Template with CKEditor

1. **Template Name:** `Test Event Invitation`
2. **CKEditor Message:**
   - Type: `Hi `
   - **Click emoji:** 😊 (should insert emoji)
   - Type: `, special invite for you!`
   - **New line**
   - Type: `Event: `
   - **Click variable button:** `{event}`
   - **New line**
   - Type: `Date: `
   - **Click variable button:** `{eventDate}`
   - **Format text:** Select some text, click Bold button

**Expected CKEditor Features:**
- ✅ Emoji toolbar shows 12 emojis
- ✅ Clicking emoji inserts it at cursor
- ✅ Variable toolbar shows 5 variables
- ✅ Clicking variable inserts it at cursor
- ✅ Bold/Italic/Color buttons work
- ✅ Live preview updates below editor

**Example Message:**
```
Hi 😊, special invite for you!

Event: {event}
Date: {eventDate}
Location: {eventLocation}

Looking forward to seeing you! 🎉

- Viewers24 Team
```

#### 7.3 Test Live Preview

**Expected Preview:**
- ✅ Shows with green WhatsApp-style bubble
- ✅ Variables replaced:
  - `{name}` → "Rajesh Kumar"
  - `{event}` → "Diwali Celebration 2026"
  - `{eventDate}` → "Nov 1, 2026"
  - `{eventLocation}` → "Grand Ballroom, Mumbai"

#### 7.4 Upload Image (Optional)

1. **Click:** "Upload image" button
2. **Select:** Any WebP image (or JPG/PNG)
3. **Wait:** Upload completes

**Expected:**
- ✅ Upload progress shows
- ✅ Image preview appears
- ✅ Toast: "Image uploaded to Viewers24 media storage"
- ✅ Preview shows image above message

#### 7.5 Save Template

1. **Click:** "Save template" button

**Expected:**
- ✅ Loading spinner on button
- ✅ Toast: "Template saved"
- ✅ Template appears in right panel
- ✅ Form resets (clears)

---

### STEP 8: Send Test Campaign

#### 8.1 Navigate to Campaigns Tab
1. **Click:** "Campaigns" tab

**Expected:**
- ✅ Campaign creation form visible
- ✅ Two audience options: "Users interested in an event" / "Upload opted-in CSV contacts"

#### 8.2 Select Event Audience

1. **Audience source:** Select "Users interested in an event"
2. **Event dropdown:** Select "Diwali Celebration 2026"
3. **Wait 2 seconds**

**Expected:**
- ✅ Audience count badge appears: "4 unique WhatsApp numbers"
- ✅ Shows number of interested users

#### 8.3 Select Connected Instance

1. **WhatsApp instance dropdown:** Select `viewers24-test`

**Expected:**
- ✅ Only "open"/"connected" instances selectable
- ✅ Instance name shows with status

#### 8.4 Choose Template (Optional)

1. **Template dropdown:** Select "Test Event Invitation" (or any template)

**Expected:**
- ✅ Message field auto-fills with template content
- ✅ Image shows if template has one
- ✅ CKEditor loads with template message

#### 8.5 Customize Message

1. **CKEditor:** Edit message as needed
2. **Add emojis:** Click emoji buttons
3. **Add variables:** Click variable buttons

**Expected:**
- ✅ All CKEditor features work
- ✅ Preview updates in real-time

#### 8.6 Enter Campaign Name

1. **Campaign name:** `Test Diwali Campaign`

#### 8.7 Send Campaign

1. **Click:** "Send campaign" button (at bottom)
2. **Confirmation popup:** Click "OK"

**Expected:**
- ✅ Confirmation dialog: "Send this campaign to 4 users who marked interest in 'Diwali Celebration 2026'?"
- ✅ After confirm: Loading spinner
- ✅ Toast: "Campaign #1 queued for 4 interested users"
- ✅ Redirects to Campaigns tab (or stays with campaign list visible)

---

### STEP 9: Monitor Campaign Status

#### 9.1 View Campaign List

**Expected Campaign Card:**
```
┌─────────────────────────────────────┐
│ Test Diwali Campaign                │
│ Diwali Celebration 2026             │
│                                     │
│ Status: queued → sending → sent     │
│ Recipients: 4                       │
│ Sent: 0 → 4                         │
│ Failed: 0                           │
│                                     │
│ Created: Just now                   │
│ [View Report] button                │
└─────────────────────────────────────┘
```

**Status Updates (auto-refresh every 3.5 seconds):**
- ✅ `queued` - Campaign created, waiting to send
- ✅ `sending` - Messages being sent (1-2 seconds delay between messages)
- ✅ `sent` - All messages sent successfully
- ⚠️ `partial` - Some messages failed
- ❌ `failed` - Campaign failed completely

#### 9.2 Check Mobile WhatsApp

**On your mobile WhatsApp (linked device):**

**Expected:**
1. ✅ Messages appear in WhatsApp chat windows (one per recipient)
2. ✅ Message content shows:
   - Variables replaced with actual data
   - `{name}` → "Rajesh Kumar", "Priya Sharma", etc.
   - `{event}` → "Diwali Celebration 2026"
   - `{eventDate}` → "Nov 1, 2026"
   - Emojis displayed correctly
3. ✅ Image attachment shows (if template had image)
4. ✅ Messages sent with ~2-4 second delay between each

#### 9.3 View Campaign Report

1. **Click:** "View Report" button on campaign card

**Expected Report:**
```
Campaign: Test Diwali Campaign
Event: Diwali Celebration 2026
Status: sent
Total Recipients: 4

Recipient Details:
┌─────────────────┬────────────────┬──────────┬──────────┐
│ Name            │ Phone          │ Status   │ Sent At  │
├─────────────────┼────────────────┼──────────┼──────────┤
│ Rajesh Kumar    │ 919876543210   │ sent     │ 13:45:01 │
│ Priya Sharma    │ 919876543211   │ sent     │ 13:45:04 │
│ Amit Patel      │ 919876543212   │ sent     │ 13:45:07 │
│ Sneha Gupta     │ 919876543213   │ sent     │ 13:45:10 │
└─────────────────┴────────────────┴──────────┴──────────┘

[Close Report] button
```

---

### STEP 10: Test CSV Upload Campaign

#### 10.1 Create Test CSV File

**Create:** `c:\xampp\htdocs\arndco.in\PROJECT\test-contacts.csv`

```csv
name,phone,consent
Test User 1,919876543220,yes
Test User 2,919876543221,yes
Test User 3,919876543222,no
Test User 4,919876543223,true
Test User 5,919876543224,1
Invalid Phone,12345,yes
Duplicate Phone,919876543220,yes
```

#### 10.2 Upload CSV

1. **Campaigns tab**
2. **Audience source:** Select "Upload opted-in CSV contacts"
3. **Click:** "Choose CSV and preview" button
4. **Select:** test-contacts.csv file

**Expected CSV Preview:**
```
✅ 4 opted-in valid contacts
⚠️ 1 not opted in (Test User 3: consent=no)
⚠️ 1 invalid phone (Invalid Phone: 12345)
⚠️ 1 duplicate removed
```

#### 10.3 Confirm Consent

1. **Checkbox:** "I confirm these contacts explicitly opted in..."
2. **Check** the checkbox

**Expected:**
- ✅ Checkbox becomes checked
- ✅ Audience badge: "4 unique opted-in WhatsApp numbers"

#### 10.4 Send CSV Campaign

1. **Select instance**
2. **Choose template** (optional)
3. **Campaign name:** `Test CSV Campaign`
4. **Click:** "Send campaign"
5. **Confirm:** "Send this campaign to 4 CSV contacts who explicitly opted in?"

**Expected:**
- ✅ Campaign created
- ✅ Messages sent to 4 contacts
- ✅ Test User 3 (consent=no) NOT included
- ✅ Invalid phone NOT included
- ✅ Duplicate removed

---

## ✅ TESTING CHECKLIST

### Instance Management
- [x] Create instance
- [x] Display QR code
- [x] Scan QR with mobile
- [x] Check connection status (shows "open")
- [x] Disconnect instance (optional)
- [x] Delete instance (optional)

### Template Management
- [x] View saved templates (6 from sample data)
- [x] Create new template
- [x] Use CKEditor rich text
- [x] Insert emoji via toolbar
- [x] Insert variable via toolbar
- [x] Live preview updates
- [x] Upload image attachment
- [x] Save template
- [x] Edit existing template
- [x] Delete template (optional)

### Campaign Management
- [x] Select event audience
- [x] View interested user count
- [x] Select connected instance
- [x] Choose template
- [x] Customize message with CKEditor
- [x] Send campaign
- [x] Monitor campaign status (queued → sending → sent)
- [x] View campaign report
- [x] Verify messages on mobile WhatsApp
- [x] Check variable replacement
- [x] Upload CSV contacts
- [x] Preview CSV recipients
- [x] Confirm consent checkbox
- [x] Send CSV campaign

---

## 🐛 TROUBLESHOOTING

### Issue: 502 Bad Gateway
**Cause:** Backend not running  
**Solution:** Start backend: `npm run dev` in backend folder

### Issue: Instance creation fails
**Cause:** Evolution API not reachable  
**Solution:** 
```bash
# Test Evolution API
curl http://152.67.7.174:8080/instance/fetchInstances

# Check backend .env
EVOLUTION_API_URL=http://152.67.7.174:8080
```

### Issue: QR code not showing
**Cause:** Evolution API error or instance already exists  
**Solution:** Delete existing instance, create new one

### Issue: Campaign stuck in "queued"
**Cause:** Backend worker not processing  
**Solution:** Check backend console for errors

### Issue: Messages not sent
**Cause:** WhatsApp instance disconnected  
**Solution:** 
1. Check instance status (should be "open")
2. Click "Check status" button
3. Re-scan QR if needed

### Issue: Variables not replaced
**Cause:** Backend variable replacement function error  
**Solution:** Check backend logs, ensure recipient data has required fields

### Issue: CKEditor not loading
**Cause:** CDN blocked or slow internet  
**Solution:** 
1. Check browser console for errors
2. Wait 10 seconds for CDN load
3. Refresh page

---

## 📊 SUCCESS CRITERIA

Your testing is **SUCCESSFUL** if:

✅ **Instances:**
- Can create instance
- QR code displays
- Mobile WhatsApp connects
- Status shows "open"

✅ **Templates:**
- CKEditor loads and works
- Emoji toolbar inserts emojis
- Variable toolbar inserts variables
- Live preview shows sample data
- Templates save successfully

✅ **Campaigns:**
- Event audience loads (shows count)
- Campaign sends to interested users
- Messages arrive on mobile WhatsApp
- Variables replaced with actual data
- Campaign status updates (queued → sent)
- Campaign report shows recipient details

✅ **CSV Campaigns:**
- CSV uploads and parses correctly
- Consent validation works
- Invalid/duplicate contacts excluded
- Messages sent to opted-in contacts only

---

## 🎓 SAMPLE TESTING SCENARIOS

### Scenario 1: Diwali Event Invitation
1. Use template: "Diwali Wishes"
2. Event: "Diwali Celebration 2026"
3. Recipients: 4 interested users
4. Expected: Welcome messages with Diwali greetings

### Scenario 2: Last Minute Reminder
1. Use template: "Event Reminder"
2. Event: "New Year Gala 2027"
3. Add emojis: ⏰📅🎉
4. Recipients: 3 interested users
5. Expected: Reminder messages with event details

### Scenario 3: Custom VIP Invitation
1. Create new template from scratch
2. Use CKEditor formatting (bold, colors)
3. Add multiple emojis and variables
4. Upload event banner image
5. Send to CSV contacts (VIP list)
6. Expected: Personalized invitations with image

---

## 📝 TESTING NOTES

### Database Queries for Verification

```sql
-- Check events
SELECT id, title, event_date, location FROM events;

-- Check interested users per event
SELECT e.title, COUNT(iu.id) as interested_count
FROM events e
LEFT JOIN interested_users iu ON e.id = iu.event_id
GROUP BY e.id;

-- Check WhatsApp templates
SELECT id, name, LEFT(message, 50) as message_preview 
FROM viewer24_whatsapp_templates;

-- Check campaigns
SELECT id, name, status, totalRecipients, sentCount, failedCount, createdAt
FROM viewer24_whatsapp_campaigns
ORDER BY createdAt DESC;

-- Check campaign recipients
SELECT c.name as campaign, r.recipientName, r.phone, r.status, r.sentAt
FROM viewer24_whatsapp_campaign_recipients r
JOIN viewer24_whatsapp_campaigns c ON r.campaignId = c.id
ORDER BY r.sentAt DESC;
```

---

## 🚀 POST-TESTING: GO LIVE!

Once all tests pass:

1. ✅ Update Evolution API URL to domain (if DNS setup):
   ```env
   EVOLUTION_API_URL=https://whatsapp.arndco.in
   ```

2. ✅ Create production WhatsApp instances

3. ✅ Import real event data

4. ✅ Create production message templates

5. ✅ Train admin users on:
   - Creating instances
   - Writing templates with CKEditor
   - Sending campaigns
   - Monitoring delivery

6. ✅ Set up monitoring:
   - Campaign success rates
   - Message delivery times
   - Failed message alerts

---

**Testing Complete!** 🎉

If all tests pass, your Viewers24 WhatsApp module is **ready for production use**!

**Last Updated:** December 21, 2026  
**Updated By:** Kiro AI
