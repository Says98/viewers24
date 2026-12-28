const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const initDb = async () => {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'user_form_db';
  const port = parseInt(process.env.DB_PORT || '3306', 10);

  try {
    // 1. Connect without database to create DB if missing
    const rootConnection = await mysql.createConnection({
      host,
      user,
      password,
      port
    });

    await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    await rootConnection.end();

    // 2. Connect to database and set up table
    const dbConnection = await mysql.createConnection({
      host,
      user,
      password,
      database,
      port
    });

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS submissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        who_are_you VARCHAR(100) NOT NULL DEFAULT '',
        whatsapp_number VARCHAR(20) NOT NULL,
        age INT NOT NULL,
        residential_area VARCHAR(255) NOT NULL,
        pincode VARCHAR(10) NOT NULL DEFAULT '',
        referral_source VARCHAR(255) NOT NULL DEFAULT '',
        referral_detail VARCHAR(255) NOT NULL DEFAULT '',
        interests TEXT,
        interest_other VARCHAR(255) NOT NULL DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    await dbConnection.query(createTableQuery);

    const createEventsTableQuery = `
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NULL,
        thumbnail_image VARCHAR(1000) NOT NULL,
        thumbnail_public_id VARCHAR(255) NOT NULL DEFAULT '',
        event_date DATE NOT NULL,
        day_of_event VARCHAR(20) NOT NULL,
        description TEXT NOT NULL,
        is_free_entry TINYINT(1) NOT NULL DEFAULT 0,
        original_ticket_price DECIMAL(10,2) NULL,
        discounted_ticket_price DECIMAL(10,2) NULL,
        genre VARCHAR(100) NOT NULL,
        genre_other VARCHAR(100) NULL,
        location VARCHAR(500) NOT NULL,
        city VARCHAR(100) NOT NULL,
        start_time TIME NULL,
        end_time TIME NULL,
        is_published TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_events_date (event_date),
        INDEX idx_events_city (city),
        INDEX idx_events_genre (genre),
        INDEX idx_events_published (is_published)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createArtistsTableQuery = `
      CREATE TABLE IF NOT EXISTS artists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        image_path VARCHAR(1000) NOT NULL,
        image_public_id VARCHAR(255) NOT NULL DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createEventArtistsTableQuery = `
      CREATE TABLE IF NOT EXISTS event_artists (
        event_id INT NOT NULL,
        artist_id INT NOT NULL,
        display_order INT NOT NULL DEFAULT 0,
        PRIMARY KEY (event_id, artist_id),
        CONSTRAINT fk_event_artists_event
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        CONSTRAINT fk_event_artists_artist
          FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE,
        INDEX idx_event_artists_order (event_id, display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createEventInterestsTableQuery = `
      CREATE TABLE IF NOT EXISTS event_interests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        submission_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_event_submission (event_id, submission_id),
        CONSTRAINT fk_event_interests_event
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        CONSTRAINT fk_event_interests_submission
          FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
        INDEX idx_event_interests_event (event_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createEventLikesTableQuery = `
      CREATE TABLE IF NOT EXISTS event_likes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        submission_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_event_like_submission (event_id, submission_id),
        CONSTRAINT fk_event_likes_event
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        CONSTRAINT fk_event_likes_submission
          FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
        INDEX idx_event_likes_event (event_id),
        INDEX idx_event_likes_submission (submission_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    const createEventCommentsTableQuery = `
      CREATE TABLE IF NOT EXISTS event_comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        submission_id INT NOT NULL,
        parent_id INT NULL,
        body TEXT NOT NULL,
        is_edited TINYINT(1) NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_event_comments_event
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        CONSTRAINT fk_event_comments_submission
          FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
        CONSTRAINT fk_event_comments_parent
          FOREIGN KEY (parent_id) REFERENCES event_comments(id) ON DELETE CASCADE,
        INDEX idx_event_comments_event_created (event_id, created_at),
        INDEX idx_event_comments_parent (parent_id),
        INDEX idx_event_comments_submission (submission_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    await dbConnection.query(createEventsTableQuery);
    await dbConnection.query(createArtistsTableQuery);
    await dbConnection.query(createEventArtistsTableQuery);
    await dbConnection.query(createEventInterestsTableQuery);
    await dbConnection.query(createEventLikesTableQuery);
    await dbConnection.query(createEventCommentsTableQuery);

    const cloudinaryMigrations = [
      `ALTER TABLE events ADD COLUMN thumbnail_public_id VARCHAR(255) NOT NULL DEFAULT '' AFTER thumbnail_image`,
      `ALTER TABLE events MODIFY COLUMN thumbnail_image VARCHAR(1000) NOT NULL`,
      `ALTER TABLE artists ADD COLUMN image_public_id VARCHAR(255) NOT NULL DEFAULT '' AFTER image_path`,
      `ALTER TABLE artists MODIFY COLUMN image_path VARCHAR(1000) NOT NULL`
    ];

    for (const migrationQuery of cloudinaryMigrations) {
      try {
        await dbConnection.query(migrationQuery);
      } catch (migrationError) {
        // Ignore if column already exists or schema already updated
      }
    }

    // Archive events do not store schedule times
    const archiveScheduleMigrations = [
      'ALTER TABLE events MODIFY COLUMN start_time TIME NULL',
      'ALTER TABLE events MODIFY COLUMN end_time TIME NULL'
    ];

    for (const migrationQuery of archiveScheduleMigrations) {
      try {
        await dbConnection.query(migrationQuery);
      } catch (migrationError) {
        // Ignore if schema already updated
      }
    }

    // Shareable event slugs
    try {
      await dbConnection.query(`
        ALTER TABLE events ADD COLUMN slug VARCHAR(255) NULL AFTER title
      `);
    } catch (colError) {
      // Column already exists
    }

    try {
      await dbConnection.query(`
        CREATE UNIQUE INDEX uniq_events_slug ON events (slug)
      `);
    } catch (indexError) {
      // Index already exists
    }

    const { slugify } = require('./eventHelpers');
    const [eventsMissingSlug] = await dbConnection.query(
      `SELECT id, title FROM events WHERE slug IS NULL OR slug = ''`
    );

    for (const eventRow of eventsMissingSlug) {
      const baseSlug = slugify(eventRow.title);
      let candidate = `${baseSlug}-${eventRow.id}`;
      let suffix = 2;
      let isUnique = false;

      while (!isUnique) {
        const [existing] = await dbConnection.execute(
          'SELECT id FROM events WHERE slug = ? AND id <> ? LIMIT 1',
          [candidate, eventRow.id]
        );
        if (!existing.length) {
          isUnique = true;
        } else {
          candidate = `${baseSlug}-${eventRow.id}-${suffix}`;
          suffix += 1;
        }
      }

      await dbConnection.execute('UPDATE events SET slug = ? WHERE id = ?', [
        candidate,
        eventRow.id
      ]);
    }

    // Ensure who_are_you column exists
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN who_are_you VARCHAR(100) NOT NULL DEFAULT '' AFTER name;
      `);
    } catch (colError) {
      // Column already exists
    }

    // Ensure pincode column exists if table was created previously without it
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN pincode VARCHAR(10) NOT NULL DEFAULT '' AFTER residential_area;
      `);
    } catch (colError) {
      // Column already exists, ignore ER_DUP_FIELDNAME (1060)
    }

    // Ensure referral_source column exists
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN referral_source VARCHAR(255) NOT NULL DEFAULT '' AFTER pincode;
      `);
    } catch (colError) {
      // Column already exists
    }

    // Ensure referral_detail column exists
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN referral_detail VARCHAR(255) NOT NULL DEFAULT '' AFTER referral_source;
      `);
    } catch (colError) {
      // Column already exists
    }

    // Ensure interests column exists
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN interests TEXT AFTER referral_detail;
      `);
    } catch (colError) {
      // Column already exists
    }

    // Ensure interest_other column exists
    try {
      await dbConnection.query(`
        ALTER TABLE submissions ADD COLUMN interest_other VARCHAR(255) NOT NULL DEFAULT '' AFTER interests;
      `);
    } catch (colError) {
      // Column already exists
    }

    await dbConnection.end();

    console.log('✅ Database and tables initialized successfully (submissions, events, artists, event_artists, event_interests, event_likes, event_comments).');
  } catch (error) {
    console.error('⚠️ DB Initialization warning:', error.message);
  }
};

module.exports = initDb;
