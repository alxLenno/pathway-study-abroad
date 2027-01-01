# GG Consult — Study Abroad & Admissions Coaching

React/Vite website and admissions workspace for paid scholarship and application support across East Africa and abroad.

Features include a configurable service catalogue with USD pricing, enquiries, assessments, adviser availability and approved bookings, shared callback requests, moderated FAQs, testimonials, destinations, scholarship discovery/review, dashboard notifications and payment management.

Payments support direct Safaricom Daraja M-Pesa Express, Flutterwave cards and PayPal. Owners configure encrypted provider credentials in the dashboard. Daraja sandbox tests support adjustable USD amounts and automatic USD/KES reference-rate conversion. Successful tests are clearly separated from real payments.

Previous public deployment: https://pathway-study-abroad.netlify.app — the latest source changes are not automatically deployed there.

## Development

```sh
npm ci
npm run dev -- --port 5176
```

Local preview uses SQLite and automatically applies the migration journal. It auto-authenticates the local owner for development. Do not expose this development server publicly. Local credentials, the encryption key, databases and test submissions are excluded from Git.

For a local Daraja sandbox callback, use `npm run dev:daraja-callback` and expose only that callback-only bridge via an HTTPS tunnel. See [payment setup](PAYMENT_SETUP.md).

## Hosting

The current API is JavaScript and uses an SQLite/D1-style database adapter. Netlify Functions and PostgreSQL migrations are included; see [Netlify setup](NETLIFY_SETUP.md). Set a stable server encryption key and enter each deployed site's provider credentials separately in its admin dashboard.

**PythonAnywhere:** React's compiled frontend can be served there, but the current backend cannot be uploaded and run unchanged. Payments, admin and data features require a Python backend port or a separately hosted API. Read [PythonAnywhere compatibility and deployment notes](PYTHONANYWHERE_SETUP.md) before uploading.

Gmail customer emails are configured under Dashboard → Email; see [Gmail setup](GMAIL_SETUP.md). They send service and unpaid payment details after the customer submits the checkout form. Legacy Resend study-plan email remains separate and paused; see [legacy email setup](EMAIL_SETUP.md).

## Validation

```sh
node --test tests/*.test.mjs
npm run build
```

The `worker/`, `drizzle/` and `.openai/` files preserve the original Sites runtime integration. The browser build can also be produced using `npm run build:netlify`.
