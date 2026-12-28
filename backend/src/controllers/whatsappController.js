const net = require('net');
const path = require('path');
const { pool } = require('../config/db');
const EventModel = require('../models/eventModel');
const {
  createInstance,
  getQrCode,
  getConnectionState,
  logoutInstance,
  deleteInstance,
  sendText,
  sendImage,
  sendDocument
} = require('../services/evolutionWhatsAppService');
const { uploadWhatsAppImage, uploadWhatsAppDocument } = require('../services/cloudinaryService');
const { parseCsvContacts } = require('../utils/whatsappCsv');

const queuedCampaignIds = new Set();
let campaignQueue = Promise.resolve();

const setErrorStatus = (error, statusCode = 400) => {
  error.statusCode = error.statusCode || statusCode;
  return error;
};

const connectedStatus = (status) => status === 'open' || status === 'connected';

const safeFileName = (value) =>
  String(value || '')
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    .replace(/[\u0000-\u001f]/g, '')
    .slice(0, 255);

const getQrValue = (data) => {
  const value = data?.base64 || data?.qrcode?.base64 || data?.qrcode;
  if (!value || typeof value !== 'string') return null;
  return value.startsWith('data:image') ? value : `data:image/png;base64,${value}`;
};

const getStateValue = (data) =>
  String(data?.instance?.state || data?.state || data?.status || 'close');

const validateImageUrl = (value) => {
  if (!value) return null;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw setErrorStatus(new Error('Media URL must be a valid HTTPS URL.'));
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (
    parsed.protocol !== 'https:' ||
    parsed.username ||
    parsed.password ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    !hostname.includes('.') ||
    net.isIP(hostname)
  ) {
    throw setErrorStatus(new Error('Use a public HTTPS media URL (for example, an uploaded Viewers24 file).'));
  }
  return parsed.toString();
};

const normalizePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
};

const formatMessage = (content, recipient, eventTitle) =>
  String(content || '')
    .replace(/\{name\}/gi, recipient.name || 'there')
    .replace(/\{phone\}/gi, recipient.phone)
    .replace(/\{event\}/gi, eventTitle);

const getInstance = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM viewer24_whatsapp_instances WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
};

const failCampaign = async (campaignId, message) => {
  const errorMessage = String(message || 'Campaign stopped').slice(0, 1000);
  await pool.execute(
    `UPDATE viewer24_whatsapp_campaign_recipients
     SET status = 'failed', error_message = ?
     WHERE campaign_id = ? AND status IN ('queued', 'sending')`,
    [errorMessage, campaignId]
  );
  await pool.execute(
    `UPDATE viewer24_whatsapp_campaigns
     SET status = 'failed',
         failed_count = (SELECT COUNT(*) FROM viewer24_whatsapp_campaign_recipients WHERE campaign_id = ? AND status = 'failed'),
         completed_at = NOW()
     WHERE id = ? AND status IN ('queued', 'sending')`,
    [campaignId, campaignId]
  );
};

const processCampaign = async (campaignId) => {
  const [campaignRows] = await pool.execute(
    `SELECT c.*, i.instance_name
     FROM viewer24_whatsapp_campaigns c
     LEFT JOIN viewer24_whatsapp_instances i ON i.id = c.instance_id
     WHERE c.id = ? LIMIT 1`,
    [campaignId]
  );
  const campaign = campaignRows[0];
  if (!campaign || campaign.status !== 'queued') return;

  const [claimResult] = await pool.execute(
    `UPDATE viewer24_whatsapp_campaigns SET status = 'sending', started_at = NOW()
     WHERE id = ? AND status = 'queued'`,
    [campaignId]
  );
  if (!claimResult.affectedRows) return;

  if (!campaign.instance_name) {
    await failCampaign(campaignId, 'The WhatsApp instance for this campaign no longer exists.');
    return;
  }

  const state = getStateValue(await getConnectionState(campaign.instance_name)).toLowerCase();
  if (state !== 'open' && state !== 'connected') {
    await pool.execute(
      `UPDATE viewer24_whatsapp_campaign_recipients
       SET status = 'failed', error_message = 'WhatsApp instance is not connected'
       WHERE campaign_id = ? AND status = 'queued'`,
      [campaignId]
    );
    await pool.execute(
      `UPDATE viewer24_whatsapp_campaigns
       SET status = 'failed', failed_count = total_recipients, completed_at = NOW()
       WHERE id = ?`,
      [campaignId]
    );
    return;
  }

  const [recipients] = await pool.execute(
    `SELECT id, recipient_name, phone
     FROM viewer24_whatsapp_campaign_recipients
     WHERE campaign_id = ? AND status = 'queued'
     ORDER BY id ASC`,
    [campaignId]
  );

  for (const recipient of recipients) {
    await pool.execute(
      `UPDATE viewer24_whatsapp_campaign_recipients SET status = 'sending' WHERE id = ?`,
      [recipient.id]
    );

    try {
      const message = formatMessage(
        campaign.message_content,
        { name: recipient.recipient_name, phone: recipient.phone },
        campaign.event_title
      );
      const result = campaign.media_url
        ? campaign.media_type === 'document'
          ? await sendDocument(
            campaign.instance_name,
            recipient.phone,
            campaign.media_url,
            campaign.media_file_name || 'document.pdf',
            message
          )
          : await sendImage(campaign.instance_name, recipient.phone, campaign.media_url, message)
        : await sendText(campaign.instance_name, recipient.phone, message);
      const messageId = result?.key?.id || result?.messageId || result?.id || null;

      await pool.execute(
        `UPDATE viewer24_whatsapp_campaign_recipients
         SET status = 'sent', message_id = ?, sent_at = NOW(), error_message = NULL
         WHERE id = ?`,
        [messageId, recipient.id]
      );
      await pool.execute(
        'UPDATE viewer24_whatsapp_campaigns SET sent_count = sent_count + 1 WHERE id = ?',
        [campaignId]
      );
    } catch (error) {
      const errorMessage = String(error.message || 'WhatsApp send failed').slice(0, 1000);
      await pool.execute(
        `UPDATE viewer24_whatsapp_campaign_recipients
         SET status = 'failed', error_message = ? WHERE id = ?`,
        [errorMessage, recipient.id]
      );
      await pool.execute(
        'UPDATE viewer24_whatsapp_campaigns SET failed_count = failed_count + 1 WHERE id = ?',
        [campaignId]
      );
    }
  }

  await pool.execute(
    `UPDATE viewer24_whatsapp_campaigns
     SET status = IF(sent_count = 0 AND failed_count > 0, 'failed', 'completed'),
         completed_at = NOW()
     WHERE id = ?`,
    [campaignId]
  );
};

const scheduleCampaign = (campaignId) => {
  if (queuedCampaignIds.has(campaignId)) return;
  queuedCampaignIds.add(campaignId);
  campaignQueue = campaignQueue
    .then(() => processCampaign(campaignId))
    .catch(async (error) => {
      console.error(`WhatsApp campaign ${campaignId} failed:`, error.message);
      try {
        await failCampaign(campaignId, error.message);
      } catch (failureError) {
        console.error(`Could not persist WhatsApp campaign ${campaignId} failure:`, failureError.message);
      }
    })
    .finally(() => queuedCampaignIds.delete(campaignId));
};

const resumeQueuedCampaigns = async () => {
  const [rows] = await pool.execute(
    `SELECT id FROM viewer24_whatsapp_campaigns WHERE status = 'queued' ORDER BY id ASC`
  );
  rows.forEach((row) => scheduleCampaign(row.id));
};

const listInstances = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, instance_name AS instanceName, status, qr_code AS qrCode, created_at AS createdAt
       FROM viewer24_whatsapp_instances ORDER BY id DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const createWhatsappInstance = async (req, res, next) => {
  try {
    const instanceName = String(req.body.instanceName || '').trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,49}$/.test(instanceName)) {
      throw setErrorStatus(new Error('Instance name must be 3–50 characters using letters, numbers, dots, underscores, or hyphens.'));
    }

    const [existingRows] = await pool.execute(
      'SELECT id FROM viewer24_whatsapp_instances WHERE instance_name = ? LIMIT 1',
      [instanceName]
    );
    if (existingRows.length) throw setErrorStatus(new Error('This instance is already registered in Viewers24.'), 409);

    const result = await createInstance(instanceName);
    const qrCode = getQrValue(result);
    if (!result?.instance) {
      throw setErrorStatus(new Error(result?.message || result?.error || 'Evolution API did not create the instance.'));
    }

    let insertResult;
    try {
      [insertResult] = await pool.execute(
        `INSERT INTO viewer24_whatsapp_instances (instance_name, status, qr_code)
         VALUES (?, ?, ?)`,
        [instanceName, qrCode ? 'connecting' : 'close', qrCode]
      );
    } catch (error) {
      try {
        await deleteInstance(instanceName);
      } catch (cleanupError) {
        console.error(`Could not clean up unregistered Evolution instance ${instanceName}:`, cleanupError.message);
      }
      throw error;
    }
    res.status(201).json({
      success: true,
      data: { id: insertResult.insertId, instanceName, status: qrCode ? 'connecting' : 'close', qrCode }
    });
  } catch (error) {
    next(error);
  }
};

const refreshWhatsappQr = async (req, res, next) => {
  try {
    const instance = await getInstance(req.params.id);
    if (!instance) return res.status(404).json({ success: false, message: 'WhatsApp instance not found.' });

    const result = await getQrCode(instance.instance_name);
    const qrCode = getQrValue(result);
    if (!qrCode) {
      throw setErrorStatus(new Error(result?.message || result?.error || 'Evolution API did not return a QR code.'));
    }

    await pool.execute(
      `UPDATE viewer24_whatsapp_instances SET qr_code = ?, status = 'connecting' WHERE id = ?`,
      [qrCode, instance.id]
    );
    res.json({ success: true, data: { qrCode, status: 'connecting' } });
  } catch (error) {
    next(error);
  }
};

const pollWhatsappStatus = async (req, res, next) => {
  try {
    const instance = await getInstance(req.params.id);
    if (!instance) return res.status(404).json({ success: false, message: 'WhatsApp instance not found.' });

    const result = await getConnectionState(instance.instance_name);
    const status = getStateValue(result).toLowerCase();
    await pool.execute(
      `UPDATE viewer24_whatsapp_instances SET status = ?, qr_code = IF(? = 1, NULL, qr_code) WHERE id = ?`,
      [status, connectedStatus(status) ? 1 : 0, instance.id]
    );
    res.json({ success: true, data: { status } });
  } catch (error) {
    next(error);
  }
};

const disconnectWhatsappInstance = async (req, res, next) => {
  try {
    const instance = await getInstance(req.params.id);
    if (!instance) return res.status(404).json({ success: false, message: 'WhatsApp instance not found.' });

    await logoutInstance(instance.instance_name);
    await pool.execute(
      `UPDATE viewer24_whatsapp_instances SET status = 'close', qr_code = NULL WHERE id = ?`,
      [instance.id]
    );
    res.json({ success: true, message: 'WhatsApp instance disconnected.' });
  } catch (error) {
    next(error);
  }
};

const removeWhatsappInstance = async (req, res, next) => {
  try {
    const instance = await getInstance(req.params.id);
    if (!instance) return res.status(404).json({ success: false, message: 'WhatsApp instance not found.' });

    try {
      await logoutInstance(instance.instance_name);
    } catch (error) {
      if (error.evolutionStatus !== 404) throw error;
    }
    try {
      await deleteInstance(instance.instance_name);
    } catch (error) {
      if (error.evolutionStatus !== 404) throw error;
    }
    await pool.execute('DELETE FROM viewer24_whatsapp_instances WHERE id = ?', [instance.id]);
    res.json({ success: true, message: 'WhatsApp instance deleted.' });
  } catch (error) {
    next(error);
  }
};

const listEvents = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT e.id, e.title, e.event_date AS eventDate,
              COUNT(DISTINCT ei.submission_id) AS interestedCount
       FROM events e
       LEFT JOIN event_interests ei ON ei.event_id = e.id
       GROUP BY e.id, e.title, e.event_date
       ORDER BY e.event_date DESC, e.id DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const getAudienceCount = async (req, res, next) => {
  try {
    const eventId = Number(req.params.eventId);
    const event = await EventModel.findById(eventId, { includeUnpublished: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    const [rows] = await pool.execute(
      `SELECT s.whatsapp_number
       FROM event_interests ei
       INNER JOIN submissions s ON s.id = ei.submission_id
       WHERE ei.event_id = ? AND s.whatsapp_number <> ''`,
      [eventId]
    );
    const phones = new Set();
    let invalidCount = 0;
    rows.forEach((row) => {
      const phone = normalizePhone(row.whatsapp_number);
      if (phone) phones.add(phone);
      else invalidCount += 1;
    });
    res.json({
      success: true,
      data: { eventId, eventTitle: event.title, total: phones.size, invalidCount }
    });
  } catch (error) {
    next(error);
  }
};

const listTemplates = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, message_content AS message, image_url AS imageUrl,
              created_at AS createdAt, updated_at AS updatedAt
       FROM viewer24_whatsapp_templates ORDER BY updated_at DESC, id DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const saveTemplate = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const message = String(req.body.message || '').trim();
    const imageUrl = validateImageUrl(req.body.imageUrl);
    const rawId = req.params.id;
    const id = Number(rawId || 0);

    if (!name || name.length > 100) throw setErrorStatus(new Error('Template name is required and must be 100 characters or fewer.'));
    if (!message && !imageUrl) throw setErrorStatus(new Error('Add message text, an image, or both to the template.'));
    if (message.length > 4000) throw setErrorStatus(new Error('Template message cannot exceed 4,000 characters.'));
    if (rawId && (!Number.isInteger(id) || id < 1)) throw setErrorStatus(new Error('Invalid template ID.'));

    if (id) {
      const [existingRows] = await pool.execute(
        'SELECT id FROM viewer24_whatsapp_templates WHERE id = ? LIMIT 1',
        [id]
      );
      if (!existingRows.length) return res.status(404).json({ success: false, message: 'Template not found.' });
      const [result] = await pool.execute(
        `UPDATE viewer24_whatsapp_templates SET name = ?, message_content = ?, image_url = ? WHERE id = ?`,
        [name, message, imageUrl, id]
      );
      return res.json({ success: true, message: 'Template updated.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO viewer24_whatsapp_templates (name, message_content, image_url) VALUES (?, ?, ?)`,
      [name, message, imageUrl]
    );
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

const deleteTemplate = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM viewer24_whatsapp_templates WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Template not found.' });
    res.json({ success: true, message: 'Template deleted.' });
  } catch (error) {
    next(error);
  }
};

const uploadCampaignImage = async (req, res, next) => {
  try {
    const image = await uploadWhatsAppImage(req.file.buffer);
    res.status(201).json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
};

const uploadCampaignDocument = async (req, res, next) => {
  try {
    const fileName = safeFileName(req.file.originalname);
    const document = await uploadWhatsAppDocument(req.file.buffer, fileName || 'document.pdf');
    res.status(201).json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
};

const previewWhatsappRecipients = async (req, res, next) => {
  try {
    const data = parseCsvContacts(req.file.buffer, normalizePhone);
    res.json({ success: true, data });
  } catch (error) {
    next(setErrorStatus(error));
  }
};

const createCampaign = async (req, res, next) => {
  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    const audienceType = String(req.body.audienceType || 'event');
    const eventId = audienceType === 'event' ? Number(req.body.eventId) : null;
    const instanceId = Number(req.body.instanceId);
    const hasTemplate = req.body.templateId !== undefined
      && req.body.templateId !== null
      && String(req.body.templateId).trim() !== '';
    const templateId = hasTemplate ? Number(req.body.templateId) : null;
    const name = String(req.body.name || '').trim();
    const message = String(req.body.message || '').trim();
    const mediaUrl = validateImageUrl(req.body.mediaUrl || req.body.imageUrl);
    const mediaType = mediaUrl ? String(req.body.mediaType || 'image') : 'none';
    const mediaFileName = mediaType === 'document' ? safeFileName(req.body.mediaFileName) : null;
    if (!['event', 'csv', 'manual'].includes(audienceType)) {
      throw setErrorStatus(new Error('Choose a supported audience source.'));
    }
    if (!instanceId || !Number.isInteger(instanceId)) {
      throw setErrorStatus(new Error('Choose a valid WhatsApp instance.'));
    }
    if (audienceType === 'event' && (!eventId || !Number.isInteger(eventId))) {
      throw setErrorStatus(new Error('Choose a valid event.'));
    }
    if (audienceType === 'manual' && !req.body.phoneNumber) {
      throw setErrorStatus(new Error('Phone number is required for manual messages.'));
    }
    if (!name || name.length > 150) throw setErrorStatus(new Error('Campaign name is required and must be 150 characters or fewer.'));
    if (!message && !mediaUrl) throw setErrorStatus(new Error('Add message text or an attachment to the campaign.'));
    if (message.length > 4000) throw setErrorStatus(new Error('Campaign message cannot exceed 4,000 characters.'));
    if (!['none', 'image', 'document'].includes(mediaType)) {
      throw setErrorStatus(new Error('Choose a supported campaign attachment.'));
    }
    if (mediaType === 'document' && (!mediaFileName || path.extname(mediaFileName).toLowerCase() !== '.pdf')) {
      throw setErrorStatus(new Error('Campaign documents must have a valid PDF filename.'));
    }

    let eventTitle = 'CSV contacts';
    if (audienceType === 'event') {
      const event = await EventModel.findById(eventId, { includeUnpublished: true });
      if (!event) throw setErrorStatus(new Error('Selected event was not found.'), 404);
      eventTitle = event.title;
    } else if (audienceType === 'manual') {
      eventTitle = 'Manual message';
    } else if (req.body.consentConfirmed !== true) {
      throw setErrorStatus(new Error('Confirm that every imported contact opted in to WhatsApp messages.'));
    }

    const instance = await getInstance(instanceId);
    if (!instance) throw setErrorStatus(new Error('Selected WhatsApp instance was not found.'), 404);
    if (templateId) {
      if (!Number.isInteger(templateId) || templateId < 1) {
        throw setErrorStatus(new Error('Template ID must be a valid integer.'));
      }
      const [templateRows] = await pool.execute(
        'SELECT id FROM viewer24_whatsapp_templates WHERE id = ? LIMIT 1',
        [templateId]
      );
      if (!templateRows.length) throw setErrorStatus(new Error('Selected template was not found.'), 404);
    } else if (hasTemplate) {
      throw setErrorStatus(new Error('Template ID must be a valid integer.'));
    }

    const recipientByPhone = new Map();
    if (audienceType === 'manual') {
      // Manual single phone number
      const phone = normalizePhone(req.body.phoneNumber);
      if (!phone) {
        throw setErrorStatus(new Error('Invalid WhatsApp number provided.'));
      }
      recipientByPhone.set(phone, {
        submissionId: null,
        name: String(req.body.recipientName || 'Manual recipient').slice(0, 100),
        phone
      });
    } else if (audienceType === 'event') {
      const [audience] = await pool.execute(
        `SELECT s.id, s.name, s.whatsapp_number
         FROM event_interests ei
         INNER JOIN submissions s ON s.id = ei.submission_id
         WHERE ei.event_id = ? AND s.whatsapp_number <> ''
         ORDER BY ei.created_at ASC`,
        [eventId]
      );
      if (!audience.length) {
        throw setErrorStatus(new Error('No interested users with WhatsApp numbers are available for this event.'));
      }

      audience.forEach((person) => {
        const phone = normalizePhone(person.whatsapp_number);
        const key = phone || `invalid-${person.id}`;
        if (!recipientByPhone.has(key)) {
          recipientByPhone.set(key, {
            submissionId: person.id,
            name: String(person.name || '').slice(0, 100),
            phone
          });
        }
      });
    } else {
      if (!Array.isArray(req.body.recipients) || req.body.recipients.length > 5000) {
        throw setErrorStatus(new Error('CSV campaign must include no more than 5,000 opted-in contacts.'));
      }
      req.body.recipients.forEach((recipient) => {
        if (!recipient || recipient.consented !== true) {
          throw setErrorStatus(new Error('Every CSV recipient must have explicit WhatsApp opt-in.'));
        }
        const phone = normalizePhone(recipient.phone);
        if (!phone) throw setErrorStatus(new Error('CSV campaign contains an invalid WhatsApp number.'));
        if (!recipientByPhone.has(phone)) {
          recipientByPhone.set(phone, {
            submissionId: null,
            name: String(recipient.name || '').slice(0, 100),
            phone
          });
        }
      });
    }
    const recipients = [...recipientByPhone.values()];
    if (!recipients.some((recipient) => recipient.phone)) {
      throw setErrorStatus(new Error('No valid WhatsApp numbers are available in this audience.'));
    }

    await connection.beginTransaction();
    transactionStarted = true;
    const [campaignResult] = await connection.execute(
      `INSERT INTO viewer24_whatsapp_campaigns
        (event_id, event_title, instance_id, template_id, name, message_content,
         media_url, media_type, media_file_name, total_recipients, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued')`,
      [
        eventId,
        eventTitle,
        instanceId,
        templateId,
        name,
        message,
        mediaUrl,
        mediaType,
        mediaFileName,
        recipients.length
      ]
    );

    for (let start = 0; start < recipients.length; start += 500) {
      const chunk = recipients.slice(start, start + 500).map((recipient) => ([
        campaignResult.insertId,
        recipient.submissionId,
        recipient.name,
        recipient.phone || `invalid-${recipient.submissionId}`,
        recipient.phone ? 'queued' : 'failed',
        recipient.phone ? null : 'Invalid WhatsApp number'
      ]));
      await connection.query(
        `INSERT INTO viewer24_whatsapp_campaign_recipients
          (campaign_id, submission_id, recipient_name, phone, status, error_message)
         VALUES ?`,
        [chunk]
      );
    }

    const invalidCount = recipients.filter((recipient) => !recipient.phone).length;
    if (invalidCount) {
      await connection.execute(
        `UPDATE viewer24_whatsapp_campaigns SET failed_count = ? WHERE id = ?`,
        [invalidCount, campaignResult.insertId]
      );
    }
    await connection.commit();
    transactionStarted = false;
    scheduleCampaign(campaignResult.insertId);

    res.status(202).json({
      success: true,
      message: audienceType === 'manual'
        ? 'Message sent successfully.'
        : audienceType === 'event'
        ? 'Campaign queued for event-interested users.'
        : 'Campaign queued for opted-in CSV contacts.',
      data: { id: campaignResult.insertId, totalRecipients: recipients.length }
    });
  } catch (error) {
    if (connection && transactionStarted) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

const listCampaigns = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.id, c.event_id AS eventId, c.event_title AS eventTitle,
              c.name, c.status, c.total_recipients AS totalRecipients,
              c.sent_count AS sentCount, c.failed_count AS failedCount,
              c.created_at AS createdAt, c.completed_at AS completedAt,
              i.instance_name AS instanceName
       FROM viewer24_whatsapp_campaigns c
       LEFT JOIN viewer24_whatsapp_instances i ON i.id = c.instance_id
       ORDER BY c.id DESC LIMIT 50`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const getCampaign = async (req, res, next) => {
  try {
    const [campaignRows] = await pool.execute(
      `SELECT id, event_id AS eventId, event_title AS eventTitle, name, status,
              total_recipients AS totalRecipients, sent_count AS sentCount,
              failed_count AS failedCount, created_at AS createdAt, completed_at AS completedAt
       FROM viewer24_whatsapp_campaigns WHERE id = ? LIMIT 1`,
      [req.params.id]
    );
    if (!campaignRows.length) return res.status(404).json({ success: false, message: 'Campaign not found.' });

    const [recipientRows] = await pool.execute(
      `SELECT recipient_name AS name, phone, status, error_message AS error,
              message_id AS messageId, sent_at AS sentAt
       FROM viewer24_whatsapp_campaign_recipients WHERE campaign_id = ? ORDER BY id ASC`,
      [req.params.id]
    );
    res.json({ success: true, data: { ...campaignRows[0], recipients: recipientRows } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
  getCampaign,
  resumeQueuedCampaigns,
  normalizePhone,
  formatMessage,
  validateImageUrl
};
