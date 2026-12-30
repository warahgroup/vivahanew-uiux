-- When the owner last opened a WhatsApp follow-up for this couple.
ALTER TABLE leads ADD COLUMN followed_at TEXT DEFAULT '';

-- A coming wedding date and a budget now make a couple hot (see temp() in worker/index.js): bring the old rows in line.
UPDATE leads SET status='hot' WHERE status IN ('new','warm') AND trim(budget)<>'' AND lower(trim(budget))<>'not sure' AND wedding_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]*' AND substr(wedding_date,1,10)>=date('now','+330 minutes');
