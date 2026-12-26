-- What each couple asked a quotation for: [{ service, name, vendor, wants, at }], newest last.
ALTER TABLE leads ADD COLUMN requests TEXT DEFAULT '[]';
