CREATE TABLE enquiries_with_spanish (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  language TEXT NOT NULL CHECK(language IN ('tr', 'en', 'fr', 'es')),
  machineId TEXT NOT NULL DEFAULT '',
  payload_hash TEXT NOT NULL,
  notification_status TEXT NOT NULL DEFAULT 'pending' CHECK(notification_status IN ('preview', 'pending', 'sending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL,
  lease_until INTEGER,
  created_at INTEGER NOT NULL,
  sent_at INTEGER
);
INSERT INTO enquiries_with_spanish
  SELECT id, name, email, phone, message, language, machineId, payload_hash, notification_status,
    attempts, next_attempt_at, lease_until, created_at, sent_at
  FROM enquiries;
DROP TABLE enquiries;
ALTER TABLE enquiries_with_spanish RENAME TO enquiries;
CREATE INDEX enquiries_outbox ON enquiries(notification_status, next_attempt_at);
