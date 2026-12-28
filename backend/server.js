const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection } = require('./src/config/db');
const initDb = require('./src/utils/dbInit');
const { getMissingCloudinaryEnvVars } = require('./src/config/cloudinary');
const submissionRoutes = require('./src/routes/submissionRoutes');
const adminAuthRoutes = require('./src/routes/adminAuthRoutes');
const eventRoutes = require('./src/routes/eventRoutes');
const whatsappRoutes = require('./src/routes/whatsappRoutes');
const initWhatsappDb = require('./src/utils/whatsappDbInit');
const { resumeQueuedCampaigns } = require('./src/controllers/whatsappController');
const { errorHandler, notFoundHandler } = require('./src/middlewares/errorMiddleware');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const missingCloudinaryVars = getMissingCloudinaryEnvVars();
if (missingCloudinaryVars.length > 0) {
  console.warn(`⚠️ Cloudinary env vars missing: ${missingCloudinaryVars.join(', ')}. Image uploads will fail until configured.`);
}

// Core Middlewares
app.use(cors());
app.use('/api/whatsapp', express.json({ limit: '2mb' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Base URL Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to User Registration & Admin Portal API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      formSubmission: 'POST /api/submissions',
      restoreRegistration: 'POST /api/submissions/lookup',
      adminLogin: 'POST /api/admin/login',
      adminSubmissions: 'GET /api/submissions (Requires Bearer Auth Token)',
      adminStats: 'GET /api/submissions/stats (Requires Bearer Auth Token)',
      eventMeta: 'GET /api/events/meta',
      publicEvents: 'GET /api/events',
      eventInterest: 'POST /api/events/:id/interested',
      adminEvents: 'POST /api/events (Requires Bearer Auth Token)',
      whatsappAdmin: 'GET /api/whatsapp/instances (Requires Bearer Auth Token)'
    }
  });
});

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Backend server is running smoothly',
    timestamp: new Date()
  });
});

// API Routes
app.use('/api/admin', adminAuthRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/whatsapp', whatsappRoutes);

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server and initialize DB
const startServer = async () => {
  try {
    // Automatically create Database and Table if not exists
    await initDb();
    await initWhatsappDb();

    // Test pool connection
    await testConnection();

    app.listen(PORT, () => {
      console.log(`🚀 Express Server running on http://localhost:${PORT}`);
      resumeQueuedCampaigns().catch((error) => {
        console.error('Failed to resume queued WhatsApp campaigns:', error.message);
      });
    });
  } catch (error) {
    console.error('Failed to start backend server:', error);
    process.exit(1);
  }
};

startServer();
