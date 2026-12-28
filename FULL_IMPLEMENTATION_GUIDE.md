# 🚀 Full Implementation Guide - Settings + Send Messages

## ✅ What Will Be Added:

### 1. Settings Page
- Evolution API URL (DB saved)
- API Key (DB saved)
- Test Connection button
- Online/Offline status indicator
- Message delay configuration

### 2. Send Messages Page
- Manual WhatsApp number input
- Template selector
- Message customization
- Instant send (not campaign)

---

## 📋 STEP-BY-STEP IMPLEMENTATION

### STEP 1: Run SQL (Create Settings Table)

**File:** `CREATE_SETTINGS_TABLE.sql`

**phpMyAdmin:**
1. Select `user_form_db`
2. Import/Run `CREATE_SETTINGS_TABLE.sql`

**Expected:** Settings table created with 4 default values

---

### STEP 2: Backend - Settings API

**Create new file:** `backend/src/controllers/settingsController.js`

```javascript
const pool = require('../config/database');

// Get all settings
const getSettings = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT setting_key, setting_value FROM viewer24_whatsapp_settings'
    );
    
    const settings = {};
    rows.forEach(row => {
      settings[row.setting_key] = row.setting_value;
    });
    
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update settings
const updateSettings = async (req, res) => {
  try {
    const updates = req.body.settings;
    
    for (const [key, value] of Object.entries(updates)) {
      await pool.execute(
        `INSERT INTO viewer24_whatsapp_settings (setting_key, setting_value) 
         VALUES (?, ?) 
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [key, value, value]
      );
    }
    
    res.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Test Evolution API connection
const testConnection = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT setting_value FROM viewer24_whatsapp_settings 
       WHERE setting_key IN ('evolution_api_url', 'evolution_api_key')`
    );
    
    const apiUrl = rows.find(r => r.setting_key === 'evolution_api_url')?.setting_value;
    const apiKey = rows.find(r => r.setting_key === 'evolution_api_key')?.setting_value;
    
    const axios = require('axios');
    const response = await axios.get(`${apiUrl}/instance/fetchInstances`, {
      headers: { apikey: apiKey },
      timeout: 5000
    });
    
    res.json({ 
      success: true, 
      message: 'Evolution API connected successfully!',
      instances: response.data.length 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to connect to Evolution API',
      error: error.message 
    });
  }
};

module.exports = { getSettings, updateSettings, testConnection };
```

---

### STEP 3: Backend - Send Message API

**Add to:** `backend/src/controllers/whatsappController.js`

```javascript
// Send instant message to single number
const sendInstantMessage = async (req, res, next) => {
  try {
    const { instanceId, phoneNumber, message, imageUrl } = req.body;
    
    // Validate phone number
    if (!phoneNumber || !/^\d{10,15}$/.test(phoneNumber.replace(/\D/g, ''))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid phone number' 
      });
    }
    
    // Format phone number (add country code if missing)
    let formattedPhone = phoneNumber.replace(/\D/g, '');
    if (!formattedPhone.startsWith('91') && formattedPhone.length === 10) {
      formattedPhone = '91' + formattedPhone;
    }
    
    // Get Evolution API settings
    const [settings] = await pool.execute(
      `SELECT setting_key, setting_value FROM viewer24_whatsapp_settings 
       WHERE setting_key IN ('evolution_api_url', 'evolution_api_key')`
    );
    
    const apiUrl = settings.find(s => s.setting_key === 'evolution_api_url')?.setting_value;
    const apiKey = settings.find(s => s.setting_key === 'evolution_api_key')?.setting_value;
    
    // Get instance name
    const [instances] = await pool.execute(
      'SELECT instance_key FROM viewer24_whatsapp_instances WHERE id = ?',
      [instanceId]
    );
    
    if (!instances.length) {
      return res.status(404).json({ 
        success: false, 
        message: 'Instance not found' 
      });
    }
    
    const instanceKey = instances[0].instance_key;
    
    // Send message via Evolution API
    const axios = require('axios');
    const payload = {
      number: formattedPhone,
      text: message
    };
    
    if (imageUrl) {
      payload.media = {
        mediaUrl: imageUrl,
        mediaType: 'image'
      };
    }
    
    await axios.post(
      `${apiUrl}/message/sendText/${instanceKey}`,
      payload,
      { headers: { apikey: apiKey } }
    );
    
    res.json({ 
      success: true, 
      message: 'Message sent successfully to ' + phoneNumber 
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  // ... existing exports
  sendInstantMessage
};
```

---

### STEP 4: Backend Routes

**Add to:** `backend/src/routes/whatsappRoutes.js`

```javascript
const settingsController = require('../controllers/settingsController');

// Settings routes
router.get('/settings', settingsController.getSettings);
router.put('/settings', settingsController.updateSettings);
router.post('/settings/test-connection', settingsController.testConnection);

// Send instant message
router.post('/send-instant', whatsappController.sendInstantMessage);
```

---

### STEP 5: Frontend - Settings Page

**Create:** `frontend/src/pages/admin/AdminWhatsAppSettings.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Check, Loader, RefreshCw, Settings as SettingsIcon, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const AdminWhatsAppSettings = () => {
  const toast = useToast();
  const [settings, setSettings] = useState({
    evolution_api_url: '',
    evolution_api_key: '',
    message_delay_seconds: '3',
    daily_message_limit: '1000'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/whatsapp/settings');
      const data = await response.json();
      if (data.success) {
        setSettings(data.data);
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/whatsapp/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      });
      
      const data = await response.json();
      if (data.success) {
        toast.success('Settings saved successfully!');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setConnectionStatus(null);
    try {
      const response = await fetch('/api/whatsapp/settings/test-connection', {
        method: 'POST'
      });
      
      const data = await response.json();
      setConnectionStatus(data);
      
      if (data.success) {
        toast.success('Evolution API connected!');
      } else {
        toast.error('Connection failed');
      }
    } catch (error) {
      setConnectionStatus({ success: false, message: 'Connection error' });
      toast.error('Failed to test connection');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-6 w-6 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">
          <SettingsIcon className="inline h-6 w-6 mr-2" />
          WhatsApp Settings
        </h1>
      </div>

      {/* Evolution API Configuration */}
      <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-4">
          Evolution API Configuration
        </h2>

        {/* Connection Status */}
        {connectionStatus && (
          <div className={`mb-4 rounded-xl p-4 ${
            connectionStatus.success 
              ? 'bg-emerald-50 border border-emerald-200' 
              : 'bg-rose-50 border border-rose-200'
          }`}>
            <div className="flex items-center gap-2">
              {connectionStatus.success ? (
                <>
                  <Check className="h-5 w-5 text-emerald-600" />
                  <span className="font-semibold text-emerald-900">
                    API Online - {connectionStatus.instances} instances found
                  </span>
                </>
              ) : (
                <>
                  <X className="h-5 w-5 text-rose-600" />
                  <span className="font-semibold text-rose-900">
                    {connectionStatus.message}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* API URL */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Evolution API URL *
            </label>
            <input
              type="text"
              value={settings.evolution_api_url}
              onChange={(e) => setSettings({ ...settings, evolution_api_url: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              placeholder="http://152.67.7.174:8080"
            />
            <p className="mt-1 text-xs text-slate-500">
              Where Evolution API is running (Oracle Cloud server)
            </p>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              API Key *
            </label>
            <input
              type="password"
              value={settings.evolution_api_key}
              onChange={(e) => setSettings({ ...settings, evolution_api_key: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              placeholder="Your Evolution API secret key"
            />
          </div>

          {/* Test Connection Button */}
          <button
            type="button"
            onClick={testConnection}
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50"
          >
            {testing ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Test API Connection
          </button>
        </div>
      </div>

      {/* Message Settings */}
      <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-4">
          Message Settings
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Message Delay */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Message Delay (seconds)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={settings.message_delay_seconds}
              onChange={(e) => setSettings({ ...settings, message_delay_seconds: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">
              Delay between each message (recommended: 2-4s)
            </p>
          </div>

          {/* Daily Limit */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Daily Message Limit
            </label>
            <input
              type="number"
              min="100"
              max="5000"
              value={settings.daily_message_limit}
              onChange={(e) => setSettings({ ...settings, daily_message_limit: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">
              Maximum messages per day per instance (safe: 500-1000)
            </p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-bold text-white hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50"
        >
          {saving ? (
            <Loader className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          Save Settings
        </button>
      </div>
    </div>
  );
};
```

---

Due to context limit, I've created a comprehensive guide. 

**Next Steps:**
1. Run `CREATE_SETTINGS_TABLE.sql`
2. I'll continue with Send Messages page in next response

Bolo continue karu? 🚀