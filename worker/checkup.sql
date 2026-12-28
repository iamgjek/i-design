CREATE TABLE IF NOT EXISTS checkup_requests (
  token TEXT PRIMARY KEY,
  created INTEGER NOT NULL DEFAULT (unixepoch()),
  ip TEXT NOT NULL,
  mailbox TEXT NOT NULL,
  domain TEXT NOT NULL,
  address TEXT,
  page TEXT,
  used INTEGER NOT NULL DEFAULT 0
);

-- Only the hash of the one-use verification link enters the queue.
CREATE TABLE IF NOT EXISTS checkup_jobs (
  token TEXT PRIMARY KEY,
  queued INTEGER NOT NULL DEFAULT (unixepoch()),
  state TEXT NOT NULL DEFAULT 'queued',
  started INTEGER,
  available INTEGER NOT NULL DEFAULT 0,
  browser_ms INTEGER NOT NULL DEFAULT 24000,
  attempts INTEGER NOT NULL DEFAULT 0,
  sends INTEGER NOT NULL DEFAULT 0,
  result TEXT
);

CREATE TABLE IF NOT EXISTS checkup_pause (
  id INTEGER PRIMARY KEY CHECK(id=1),
  until_time INTEGER NOT NULL
);

-- One atomic transfer of the 24s hold from a pending verification to a job.
-- Older Workers used used=1 for synchronous delivery.
CREATE TRIGGER IF NOT EXISTS checkup_enqueue AFTER UPDATE OF used ON checkup_requests
WHEN OLD.used=0 AND NEW.used=2
BEGIN
  INSERT INTO checkup_jobs(token) VALUES (NEW.token);
END;

-- Taiwan calendar day for applications. Rolling 24h for browser time, including
-- queued reservations, to protect both sides of the provider's day boundary.
CREATE VIEW IF NOT EXISTS checkup_capacity AS SELECT
 EXISTS(SELECT 1 FROM checkup_pause WHERE until_time>unixepoch()) AS paused,
 (SELECT count(*) FROM checkup_requests
   WHERE created >= ((unixepoch()+28800)/86400)*86400-28800) AS applications,
 (SELECT count(*)*24000 FROM checkup_requests WHERE used=0 AND created>unixepoch()-900)
 + (SELECT coalesce(sum(browser_ms),0) FROM checkup_jobs
    WHERE started IS NULL OR started>unixepoch()-86400) AS allocated;

DROP TRIGGER IF EXISTS checkup_quota;
CREATE TRIGGER checkup_quota BEFORE INSERT ON checkup_requests
BEGIN
  SELECT RAISE(IGNORE) WHERE
    (SELECT paused OR applications>=20 OR allocated+24000>480000 FROM checkup_capacity) OR
    (SELECT count(*) FROM checkup_requests WHERE created > unixepoch()-3600 AND ip=NEW.ip) >= 3 OR
    (SELECT count(*) FROM checkup_requests WHERE created > unixepoch()-86400 AND mailbox=NEW.mailbox) >= 2 OR
    (SELECT count(*) FROM checkup_requests WHERE created > unixepoch()-86400 AND domain=NEW.domain) >= 3 OR
    EXISTS (SELECT 1 FROM checkup_requests WHERE created > unixepoch()-900 AND mailbox=NEW.mailbox AND domain=NEW.domain);
END;
