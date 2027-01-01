CREATE TABLE payment_settings(id INTEGER PRIMARY KEY,encrypted TEXT NOT NULL,updated_at BIGINT NOT NULL);
ALTER TABLE payment_invoices ADD COLUMN mpesa_phone TEXT NOT NULL DEFAULT '';
ALTER TABLE payment_invoices ADD COLUMN callback_token TEXT NOT NULL DEFAULT '';
ALTER TABLE payment_invoices ADD COLUMN merchant_request_id TEXT NOT NULL DEFAULT '';
ALTER TABLE payment_invoices ADD COLUMN verified_at BIGINT NOT NULL DEFAULT 0;
ALTER TABLE payment_invoices ADD COLUMN last_error TEXT NOT NULL DEFAULT '';
