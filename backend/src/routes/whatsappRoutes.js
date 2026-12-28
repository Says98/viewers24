const express = require('express');
const { verifyAdminToken } = require('../middlewares/authMiddleware');
const {
  handleWhatsappImageUpload,
  handleWhatsappDocumentUpload,
  handleWhatsappCsvUpload
} = require('../middlewares/whatsappUploadMiddleware');
const {
  listInstances,
  createWhatsappInstance,
  refreshWhatsappQr,
  pollWhatsappStatus,
  disconnectWhatsappInstance,
  removeWhatsappInstance,
  listEvents,
  getAudienceCount,
  listTemplates,
  saveTemplate,
  deleteTemplate,
  uploadCampaignImage,
  uploadCampaignDocument,
  previewWhatsappRecipients,
  createCampaign,
  listCampaigns,
  getCampaign
} = require('../controllers/whatsappController');

const router = express.Router();

router.use(verifyAdminToken);
router.get('/instances', listInstances);
router.post('/instances', createWhatsappInstance);
router.post('/instances/:id/qr', refreshWhatsappQr);
router.get('/instances/:id/status', pollWhatsappStatus);
router.post('/instances/:id/disconnect', disconnectWhatsappInstance);
router.delete('/instances/:id', removeWhatsappInstance);
router.get('/events', listEvents);
router.get('/events/:eventId/audience', getAudienceCount);
router.get('/templates', listTemplates);
router.post('/templates', saveTemplate);
router.put('/templates/:id', saveTemplate);
router.delete('/templates/:id', deleteTemplate);
router.post('/media', handleWhatsappImageUpload, uploadCampaignImage);
router.post('/documents', handleWhatsappDocumentUpload, uploadCampaignDocument);
router.post('/recipients/preview', handleWhatsappCsvUpload, previewWhatsappRecipients);
router.get('/campaigns', listCampaigns);
router.post('/campaigns', createCampaign);
router.get('/campaigns/:id', getCampaign);

module.exports = router;
