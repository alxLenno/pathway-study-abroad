CREATE TABLE call_requests (id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting','claimed','closed')),claimed_by TEXT,claimed_name TEXT,created_at BIGINT NOT NULL,claimed_at BIGINT,ip_hash TEXT NOT NULL);
CREATE INDEX call_requests_status_idx ON call_requests(status,created_at);
CREATE INDEX call_requests_ip_idx ON call_requests(ip_hash,created_at);
