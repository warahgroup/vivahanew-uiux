-- Vivaha database (Cloudflare D1)

-- Owner-editable content. key 'catalogue' holds the whole bundle:
-- { version, vendor, halls[], groups[], functions[], services[] } (same shape as js/data.js V.exportData()).
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- One row per couple (a lead). Created on their first message or save.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  wedding_date TEXT DEFAULT '',
  hall TEXT DEFAULT '',
  guests TEXT DEFAULT '',
  budget TEXT DEFAULT '',
  status TEXT DEFAULT 'new',          -- new | warm | hot | needs | booked | won | lost
  ai INTEGER DEFAULT 1,               -- 0 = owner took over the chat
  lang TEXT DEFAULT 'en',             -- en | tanglish | ta
  price_asks INTEGER DEFAULT 0,
  profile TEXT DEFAULT '{}',          -- JSON: functions, likes, decides, source...
  plan TEXT DEFAULT '{}',             -- JSON: { items:[{id,name,lo,hi}], checklist:[ids], functions:[ids] }
  memory TEXT DEFAULT '',             -- rolling facts the AI remembers
  notes TEXT DEFAULT '',
  unread INTEGER DEFAULT 0,
  last_text TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS leads_updated ON leads(updated_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL,
  role TEXT NOT NULL,                 -- couple | ai | team | event
  text TEXT NOT NULL,
  data TEXT DEFAULT '{}',             -- JSON: services, functions, chips, intent
  whisper INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_lead ON messages(lead_id, id);

CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY,
  lead_id TEXT,
  who TEXT DEFAULT '',
  day TEXT NOT NULL,                  -- YYYY-MM-DD
  time TEXT NOT NULL,                 -- like "4 PM"
  place TEXT DEFAULT '',
  status TEXT DEFAULT 'booked',       -- booked | done | cancelled
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS meetings_day ON meetings(day);

-- Reminders the owner sees in the admin. kind 'whatsapp' = a message for the owner to send themselves.
CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  lead_id TEXT,
  title TEXT NOT NULL,
  due_at TEXT NOT NULL,               -- ISO date-time, India time
  kind TEXT DEFAULT 'task',           -- task | whatsapp
  to_phone TEXT DEFAULT '',
  message TEXT DEFAULT '',
  done INTEGER DEFAULT 0,
  sent_at TEXT DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reminders_due ON reminders(done, due_at);

-- Anonymous questions (whisper mode). Never linked to a couple.
CREATE TABLE IF NOT EXISTS whispers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL
);
