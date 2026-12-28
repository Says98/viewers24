# 🗑️ How to Drop Duplicate Tables - Step by Step

## ⚠️ IMPORTANT: Select Database First!

The error happens because **wrong database is selected** when running DROP commands.

---

## ✅ CORRECT METHOD:

### Step 1: Select Database
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. **Left sidebar** → Click on **`user_form_db`** database
3. Database name should be **highlighted/selected**

### Step 2: Go to SQL Tab
1. After selecting `user_form_db`, click **SQL** tab (top menu)
2. Query box will open

### Step 3: Copy-Paste SQL
1. Open file: `DROP_DUPLICATES_SIMPLE.sql`
2. **Copy all content** (Ctrl+A, Ctrl+C)
3. **Paste** in SQL query box (Ctrl+V)

### Step 4: Execute
1. Click **Go** button (bottom right)
2. Wait for execution

### Step 5: Verify Success
Expected output:
```
Query OK, 0 rows affected (SET FOREIGN_KEY_CHECKS)
Query OK (DROP TABLE viewers24_whatsapp_recipients)
Query OK (DROP TABLE viewers24_whatsapp_campaigns)
Query OK (DROP TABLE viewers24_whatsapp_templates)
...
✅ Duplicate tables removed!
```

---

## 📋 SQL Content (DROP_DUPLICATES_SIMPLE.sql):

```sql
-- Make sure user_form_db is SELECTED first!

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS viewers24_whatsapp_recipients;
DROP TABLE IF EXISTS viewers24_whatsapp_campaigns;
DROP TABLE IF EXISTS viewers24_whatsapp_templates;
DROP TABLE IF EXISTS viewers24_whatsapp_settings;
DROP TABLE IF EXISTS viewers24_whatsapp_events;
DROP TABLE IF EXISTS viewers24_whatsapp_instances;

SET FOREIGN_KEY_CHECKS = 1;

SELECT '✅ Duplicate tables removed!' as Status;
```

---

## 🔴 Common Errors & Solutions:

### Error 1: Access denied to 'information_schema'
**Cause:** Wrong database selected  
**Solution:** Select `user_form_db` from left sidebar first

### Error 2: Cannot drop table (foreign key constraint)
**Cause:** Foreign key checks enabled  
**Solution:** SQL already includes `SET FOREIGN_KEY_CHECKS = 0`

### Error 3: Table doesn't exist
**Cause:** Table already deleted or never existed  
**Solution:** Ignore - `IF EXISTS` clause handles this

---

## ✅ Verification Steps:

After running DROP commands:

### Check Remaining Tables:
```sql
-- In SQL tab (with user_form_db selected):
SHOW TABLES LIKE 'viewer%';
```

**Expected Output:**
```
viewer24_whatsapp_campaign_recipients
viewer24_whatsapp_campaigns
viewer24_whatsapp_instances
viewer24_whatsapp_templates
```

**Should NOT see:**
```
viewers24_whatsapp_* (with 's' - duplicates)
```

---

## 🎯 Visual Checklist:

**Before Running DROP:**
- [ ] Left sidebar → `user_form_db` is **selected** (highlighted)
- [ ] Top bar shows: "Database: user_form_db"
- [ ] SQL tab is open
- [ ] SQL content copied from `DROP_DUPLICATES_SIMPLE.sql`

**After Running DROP:**
- [ ] No error messages
- [ ] Success message: "✅ Duplicate tables removed!"
- [ ] Run `SHOW TABLES` → Only 4 `viewer24_*` tables remain
- [ ] No `viewers24_*` tables (with 's')

---

## 🚀 Quick Command Reference:

```sql
-- 1. Select database
USE user_form_db;

-- 2. Show all tables (before)
SHOW TABLES;

-- 3. Drop duplicates
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS viewers24_whatsapp_recipients;
DROP TABLE IF EXISTS viewers24_whatsapp_campaigns;
DROP TABLE IF EXISTS viewers24_whatsapp_templates;
DROP TABLE IF EXISTS viewers24_whatsapp_settings;
DROP TABLE IF EXISTS viewers24_whatsapp_events;
DROP TABLE IF EXISTS viewers24_whatsapp_instances;
SET FOREIGN_KEY_CHECKS = 1;

-- 4. Show all tables (after)
SHOW TABLES;
```

---

## 💡 Pro Tip:

If still getting errors, run commands **ONE BY ONE**:

```sql
-- Run these separately, one at a time:

USE user_form_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS viewers24_whatsapp_recipients;
-- Wait for success, then next:

DROP TABLE IF EXISTS viewers24_whatsapp_campaigns;
-- Wait for success, then next:

DROP TABLE IF EXISTS viewers24_whatsapp_templates;
-- And so on...

SET FOREIGN_KEY_CHECKS = 1;
```

---

**Remember:** Always select `user_form_db` database FIRST before running any SQL! 🎯
