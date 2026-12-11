# Pathway: launch setup

## Current workflows

- WhatsApp chat is the primary introduction route: +254 794 401 700. The visitor presses Send in WhatsApp and arranges a call after a reply.
- Callback requests are optional and shared across the signed-in team; claims are atomic.
- Paid consultations start pending. An owner or assigned adviser approves after adding a valid Meet link.
- Create in Google Calendar opens a prefilled 90-minute event using lennoxkahati@gmail.com. Add conferencing and save in Google Calendar, then paste the Meet URL into the booking form. This does not create an event automatically.
- The WhatsApp confirmation icon prepares the date, time, adviser and Meet URL. The team presses Send in WhatsApp. WhatsApp Business automation is intentionally on hold.
- Scholarship API querying is intentionally on hold. Three official programme guides provide starting points and do not claim applications are open.

## Owner setup

1. Availability: check Lennox, Peter and Agutu's proposed slots and the estimated KES 2,500 price. Publish confirmed availability.
2. Team access: create an account with each adviser's actual email, a unique password of at least 16 characters and the matching profile. Share credentials privately. Disable accounts to revoke access; password resets also revoke prior sessions.
3. Website content: add actual Instagram, TikTok, LinkedIn, Messenger and Snapchat HTTPS profile URLs. Blank additional profiles stay hidden.
4. Review scholarship guides against official sources and publish any additional opportunities. Feedback remains private.
5. Confirm the production host. Netlify deployment previously stopped on a credit limit. Firebase is not yet provisioned; the existing SQL backend cannot be deployed as static Firebase Hosting alone.

## Automatic Google Meet creation (optional)

The connected Google Calendar tool in the chat is not an application runtime credential. The deployed app needs its own Google OAuth client and delegated calendar access before it can automatically create meetings. Never put client secrets, refresh tokens or passwords in VITE_ variables or the repository. Keep the manual Calendar-to-Meet flow until this is configured and tested.

## Production checks

Apply every database migration on the chosen host. Team login and feedback require the latest team_feedback migration. Test owner and adviser sessions, booking approval, cancellation, private data access, and callback claiming before sharing the URL. Local preview automatically opens owner mode and must never be used as a production server.
