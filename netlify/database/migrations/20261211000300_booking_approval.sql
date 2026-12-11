ALTER TABLE consultation_bookings DROP CONSTRAINT consultation_bookings_status_check;
ALTER TABLE consultation_bookings ADD CONSTRAINT consultation_bookings_status_check CHECK(status IN ('pending','booked','cancelled'));
ALTER TABLE consultation_bookings ALTER COLUMN status SET DEFAULT 'pending';
DROP INDEX consultation_booked_slot;
CREATE UNIQUE INDEX consultation_booked_slot ON consultation_bookings(member_id,slot) WHERE status IN ('pending','booked');
