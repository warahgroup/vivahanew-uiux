-- Turning a quotation request into a booking: vendor asked, quotation, follow-ups, yes, booked or lost. Shape: js/deal.js. Only the owner ever reads this.
ALTER TABLE leads ADD COLUMN deal TEXT DEFAULT '{}';
