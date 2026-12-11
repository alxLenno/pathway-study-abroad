CREATE TABLE team_accounts(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,name TEXT NOT NULL,member_id TEXT NOT NULL,password_hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,created_at BIGINT NOT NULL);
CREATE TABLE team_login_attempts(ip_hash TEXT NOT NULL,created_at BIGINT NOT NULL);
CREATE INDEX team_login_attempts_ip ON team_login_attempts(ip_hash,created_at);
CREATE TABLE feedback(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,rating INTEGER NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','reviewed','archived')),created_at BIGINT NOT NULL,ip_hash TEXT NOT NULL);
CREATE INDEX feedback_rate ON feedback(ip_hash,created_at);
