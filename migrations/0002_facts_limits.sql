-- Key facts the AI never forgets (likes, avoid, functions, decides) and request limits.
ALTER TABLE leads ADD COLUMN facts TEXT DEFAULT '{}';

CREATE TABLE IF NOT EXISTS throttle (
  key TEXT PRIMARY KEY,               -- chat:<lead> | ip:<ip> | form:<ip> | admin:<ip>
  n INTEGER NOT NULL DEFAULT 0,
  reset_at INTEGER NOT NULL           -- unix seconds when the window ends
);

-- Old reminders saved in UTC ("...Z"): rewrite them in India time like the rest.
UPDATE reminders SET due_at = strftime('%Y-%m-%dT%H:%M:%S', due_at, '+330 minutes') || '+05:30' WHERE due_at LIKE '%Z';
