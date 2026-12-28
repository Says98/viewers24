# 📱 Viewers24 WhatsApp Templates & Events - Complete Guide

## 🎭 Domain: Event Organizing Platform

**Viewers24 specializes in:**
- Concert & music events
- Cultural festivals
- Comedy shows  
- Dance performances
- Corporate conferences
- Food festivals
- Art exhibitions

---

## 📊 Sample Data Included

### 10 Sample Events:
1. **Diwali Grand Celebration 2026** - Festival
2. **New Year Gala Night 2027** - Party
3. **AR Rahman Live in Concert** - Concert
4. **Arijit Singh Unplugged** - Concert
5. **Comedy Nights with Kapil Sharma** - Comedy
6. **Bollywood Dance Spectacular** - Dance Show
7. **Holi Rang Barse Festival** - Festival
8. **Mumbai Startup Summit 2027** - Conference
9. **Contemporary Art Exhibition** - Exhibition
10. **Mumbai Street Food Festival** - Food Festival

### 12 WhatsApp Templates:
1. **Event Registration Confirmed** - Booking confirmation
2. **Event Reminder - Tomorrow** - 1-day reminder
3. **Last Few Tickets Available** - Urgency message
4. **Thank You for Attending** - Post-event gratitude
5. **Early Bird Discount Alert** - Special pricing
6. **Event Update - Important** - Cancellation/postponement
7. **Exclusive VIP Upgrade Offer** - Upsell message
8. **Group Booking Special Discount** - Bulk bookings
9. **Festival Special Invitation** - Cultural events
10. **Concert Day - Final Reminder** - Day-of reminder
11. **Share Your Experience** - Feedback request
12. **Birthday Special Event Invitation** - Personalized offer

### 20+ Interested Users:
- Real names with WhatsApp numbers
- Multiple users per event
- Ready for campaign testing

---

## 🚀 Installation Steps

### Step 1: Run SQL Script

**Option A: phpMyAdmin**
```
1. Open phpMyAdmin in browser
2. Select database: user_form_db
3. Click "Import" tab
4. Choose file: INSERT_VIEWERS24_DATA.sql
5. Click "Go" button
```

**Option B: MySQL Command Line**
```bash
mysql -u root -p
source c:/xampp/htdocs/arndco.in/PROJECT/INSERT_VIEWERS24_DATA.sql
```

**Expected Output:**
```
✅ VIEWERS24 DATA INSERTED SUCCESSFULLY!

Events Inserted: 10
Interested Users: 20+
WhatsApp Templates: 12
```

### Step 2: Verify Data

```sql
-- Check events
SELECT title, event_date, category FROM events ORDER BY event_date;

-- Check templates
SELECT name FROM viewer24_whatsapp_templates;

-- Check interested users
SELECT e.title, COUNT(iu.id) as interested_count
FROM events e
LEFT JOIN interested_users iu ON e.id = iu.event_id
GROUP BY e.id;
```

---

## 📝 Template Details

### 1. Event Registration Confirmed
**Use Case:** Send immediately after user books ticket  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Celebratory, informative  
**CTA:** Prepare for event (bring ID, arrive early)

### 2. Event Reminder - Tomorrow
**Use Case:** Send 1 day before event  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Friendly reminder  
**CTA:** Final preparations checklist

### 3. Last Few Tickets Available
**Use Case:** Create urgency when 80% tickets sold  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Urgent, FOMO (Fear of Missing Out)  
**CTA:** Book immediately

### 4. Thank You for Attending
**Use Case:** Send next day after event  
**Variables:** {name}, {event}  
**Tone:** Gratitude, engagement  
**CTA:** Share feedback, get discount for next event

### 5. Early Bird Discount Alert
**Use Case:** Launch new event with special pricing  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Exciting, time-limited offer  
**CTA:** Book within 48 hours

### 6. Event Update - Important
**Use Case:** Emergency communication (cancellation/postponement)  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Apologetic, professional  
**CTA:** Choose new date or request refund

### 7. Exclusive VIP Upgrade Offer
**Use Case:** Upsell to existing ticket holders  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Exclusive, premium  
**CTA:** Upgrade for better experience

### 8. Group Booking Special Discount
**Use Case:** Encourage bulk bookings  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Fun, social  
**CTA:** Bring friends, save money

### 9. Festival Special Invitation
**Use Case:** Cultural/festival events  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Festive, warm, inclusive  
**CTA:** Register with family

### 10. Concert Day - Final Reminder
**Use Case:** Send on event day morning  
**Variables:** {name}, {event}, {eventLocation}, {phone}  
**Tone:** Hype, excitement  
**CTA:** Final checklist before leaving

### 11. Share Your Experience
**Use Case:** Post-event feedback collection  
**Variables:** {name}, {event}  
**Tone:** Friendly, grateful  
**CTA:** Complete survey for discount

### 12. Birthday Special Event Invitation
**Use Case:** Personalized birthday offers  
**Variables:** {name}, {event}, {eventDate}, {eventLocation}, {phone}  
**Tone:** Celebratory, special  
**CTA:** Celebrate birthday at event

---

## 🎯 Campaign Strategy Guide

### Campaign Type 1: Pre-Event Hype
**Timeline:**
- 30 days before: Early Bird Discount
- 14 days before: Last Few Tickets
- 1 day before: Event Reminder
- Event day: Concert Day Final Reminder

**Example Flow:**
```
Day -30: Early Bird Discount Alert
Day -14: Last Few Tickets Available
Day -7:  VIP Upgrade Offer
Day -1:  Event Reminder - Tomorrow
Day 0:   Concert Day - Final Reminder
Day +1:  Thank You for Attending
Day +3:  Share Your Experience
```

### Campaign Type 2: Festival Invitation
**Best Templates:**
- Festival Special Invitation
- Group Booking Discount
- Event Registration Confirmed
- Event Reminder - Tomorrow

### Campaign Type 3: Urgency/Flash Sale
**Best Templates:**
- Last Few Tickets Available
- Early Bird Discount Alert
- Group Booking Special Discount

### Campaign Type 4: Post-Event Engagement
**Best Templates:**
- Thank You for Attending
- Share Your Experience
- Early Bird for Next Event

---

## 💡 Best Practices

### Variable Usage:
```
{name} - Personalization (Always use!)
{event} - Event title
{eventDate} - Formatted date
{eventLocation} - Venue details
{phone} - Support contact number
```

### Emoji Guidelines:
✅ **Use liberally** - Makes messages engaging  
✅ **Relevant emojis** - Match event type (🎤 concerts, 🎭 shows)  
✅ **Don't overdo** - Max 5-7 per message  
❌ **Avoid** - Unprofessional emojis for corporate events

### Message Length:
- **Short (< 100 words):** Reminders, confirmations
- **Medium (100-150 words):** Invitations, offers
- **Long (150-200 words):** Detailed info, checklists

### CTA Strength:
🔥 **Strong:** "Book NOW!", "Limited seats!", "Hurry!"  
👍 **Medium:** "Register today", "Join us", "RSVP now"  
😊 **Soft:** "Learn more", "Check details", "Visit website"

---

## 🧪 Testing Guide

### Test Campaign 1: Diwali Event
1. Select event: "Diwali Grand Celebration 2026"
2. Use template: "Event Registration Confirmed"
3. Recipients: 5 interested users
4. Expected: Welcome messages with Diwali theme

### Test Campaign 2: AR Rahman Concert
1. Select event: "AR Rahman Live in Concert"
2. Use template: "Concert Day - Final Reminder"
3. Recipients: 6 interested users
4. Expected: Hype messages with concert checklist

### Test Campaign 3: Group Booking
1. Create custom message using template: "Group Booking Special Discount"
2. Add emojis: 👥🎉🎟️
3. Test with CSV upload (5 contacts)
4. Expected: Discount offer messages

---

## 📊 Expected Results After Import

**Dashboard Stats:**
- Connected Numbers: 0 (need to create instances)
- Active Campaigns: 0 (need to send first campaign)
- Messages Today: 0
- This Week: 0

**After First Campaign:**
- Connected Numbers: 1
- Active Campaigns: 1 → 0 (after sending)
- Messages Today: 5 (if 5 recipients)
- This Week: 5

---

## 🎨 Customization Tips

### Add More Events:
```sql
INSERT INTO events (title, description, event_date, event_time, location, category, thumbnail_url) 
VALUES ('Your Event Name', 'Description', '2027-04-15', '19:00:00', 'Venue', 'Category', 'image-url');
```

### Add More Templates:
```sql
INSERT INTO viewer24_whatsapp_templates (name, message, imageUrl) 
VALUES ('Template Name', 'Message with {variables}', 'optional-image-url');
```

### Modify Existing Templates:
```sql
UPDATE viewer24_whatsapp_templates 
SET message = 'Updated message with {variables}' 
WHERE name = 'Template Name';
```

---

## ✅ Post-Import Checklist

- [ ] SQL script executed successfully
- [ ] 10 events visible in Events CMS
- [ ] 12 templates visible in WhatsApp → Templates tab
- [ ] 20+ interested users added
- [ ] Dashboard shows correct stats
- [ ] Can select events in Campaigns tab
- [ ] Can choose templates in Campaigns tab
- [ ] Events have interested user counts

---

## 🚀 Next Steps

1. ✅ Import this SQL file
2. ✅ Restart backend (if running)
3. ✅ Reload frontend
4. ✅ Check Dashboard stats
5. ✅ View Templates tab (12 templates)
6. ✅ Create WhatsApp instance
7. ✅ Send test campaign
8. ✅ Monitor delivery

---

**Viewers24 Event Platform Ready!** 🎉

Event-focused templates + sample events now available for WhatsApp marketing campaigns!
