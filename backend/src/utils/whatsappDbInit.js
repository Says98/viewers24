const { pool } = require('../config/db');

const initWhatsappDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS viewer24_whatsapp_instances (
      id INT AUTO_INCREMENT PRIMARY KEY,
      instance_name VARCHAR(100) NOT NULL UNIQUE,
      status VARCHAR(32) NOT NULL DEFAULT 'close',
      qr_code MEDIUMTEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS viewer24_whatsapp_templates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      message_content TEXT NOT NULL,
      image_url VARCHAR(1000) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_viewer24_whatsapp_templates_name (name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS viewer24_whatsapp_campaigns (
      id INT AUTO_INCREMENT PRIMARY KEY,
      event_id INT NULL,
      event_title VARCHAR(255) NOT NULL,
      instance_id INT NULL,
      template_id INT NULL,
      name VARCHAR(150) NOT NULL,
      message_content TEXT NOT NULL,
      media_url VARCHAR(1000) NULL,
      media_type VARCHAR(16) NOT NULL DEFAULT 'image',
      media_file_name VARCHAR(255) NULL,
      status VARCHAR(24) NOT NULL DEFAULT 'queued',
      total_recipients INT NOT NULL DEFAULT 0,
      sent_count INT NOT NULL DEFAULT 0,
      failed_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      started_at DATETIME NULL,
      completed_at DATETIME NULL,
      CONSTRAINT fk_viewer24_whatsapp_campaign_event
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL,
      CONSTRAINT fk_viewer24_whatsapp_campaign_instance
        FOREIGN KEY (instance_id) REFERENCES viewer24_whatsapp_instances(id) ON DELETE SET NULL,
      CONSTRAINT fk_viewer24_whatsapp_campaign_template
        FOREIGN KEY (template_id) REFERENCES viewer24_whatsapp_templates(id) ON DELETE SET NULL,
      INDEX idx_whatsapp_campaign_status (status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const campaignMediaMigrations = [
    `ALTER TABLE viewer24_whatsapp_campaigns
      ADD COLUMN media_type VARCHAR(16) NOT NULL DEFAULT 'image' AFTER media_url`,
    `ALTER TABLE viewer24_whatsapp_campaigns
      ADD COLUMN media_file_name VARCHAR(255) NULL AFTER media_type`
  ];
  for (const migration of campaignMediaMigrations) {
    try {
      await pool.query(migration);
    } catch (error) {
      if (error.code !== 'ER_DUP_FIELDNAME') throw error;
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS viewer24_whatsapp_campaign_recipients (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      campaign_id INT NOT NULL,
      submission_id INT NULL,
      recipient_name VARCHAR(100) NOT NULL DEFAULT '',
      phone VARCHAR(20) NOT NULL,
      status VARCHAR(24) NOT NULL DEFAULT 'queued',
      error_message VARCHAR(1000) NULL,
      message_id VARCHAR(255) NULL,
      sent_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_viewer24_whatsapp_recipient_campaign
        FOREIGN KEY (campaign_id) REFERENCES viewer24_whatsapp_campaigns(id) ON DELETE CASCADE,
      UNIQUE KEY uniq_whatsapp_campaign_phone (campaign_id, phone),
      INDEX idx_whatsapp_recipient_status (campaign_id, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // A recipient left in "sending" may have received the message before a crash.
  await pool.query(`
    UPDATE viewer24_whatsapp_campaign_recipients
    SET status = 'failed',
        error_message = 'Delivery uncertain after server restart; not retried automatically'
    WHERE status = 'sending'
  `);
  await pool.query(`
    UPDATE viewer24_whatsapp_campaign_recipients
    SET status = 'failed',
        error_message = 'Campaign interrupted by server restart; not retried automatically'
    WHERE status = 'queued'
      AND campaign_id IN (SELECT id FROM viewer24_whatsapp_campaigns WHERE status = 'sending')
  `);
  await pool.query(`
    UPDATE viewer24_whatsapp_campaigns
    SET status = 'failed',
        failed_count = (
          SELECT COUNT(*) FROM viewer24_whatsapp_campaign_recipients
          WHERE campaign_id = viewer24_whatsapp_campaigns.id AND status = 'failed'
        ),
        completed_at = COALESCE(completed_at, NOW())
    WHERE status = 'sending'
  `);
};

module.exports = initWhatsappDb;
