CREATE TABLE consultation_bookings(id TEXT PRIMARY KEY,member_id TEXT NOT NULL,member_name TEXT NOT NULL,slot TEXT NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL,price TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'booked' CHECK(status IN ('booked','cancelled')),created_at BIGINT NOT NULL,ip_hash TEXT NOT NULL);
CREATE UNIQUE INDEX consultation_booked_slot ON consultation_bookings(member_id,slot) WHERE status = 'booked';
CREATE INDEX consultation_booking_rate ON consultation_bookings(ip_hash,created_at);
