# PythonAnywhere compatibility and next steps

## Current status

This repository contains a React frontend and a JavaScript API. It does **not** yet contain a Flask/Django backend or PythonAnywhere WSGI application. Uploading the repository alone will not produce a working full site on PythonAnywhere.

PythonAnywhere can serve the compiled React assets, but it cannot host this JavaScript HTTP backend directly. The admin dashboard, stored content, bookings, enquiries, scholarship refresh and all payment verification depend on that backend. A static frontend preview does not provide those features.

Official references:
- [PythonAnywhere guidance on Node.js servers](https://www.pythonanywhere.com/forums/topic/33573/)
- [Static site hosting](https://help.pythonanywhere.com/pages/HostingAStaticSite/)
- [Flask deployment](https://help.pythonanywhere.com/pages/Flask/)
- [Outbound network restrictions](https://help.pythonanywhere.com/pages/403ForbiddenError/)
- [Current free-account allowlist](https://www.pythonanywhere.com/whitelist/)

## Get the source

In a PythonAnywhere console, where Git is available:

```sh
git clone https://github.com/alxLenno/pathway-study-abroad.git
cd pathway-study-abroad
```

Do not upload `.env`, `.local-preview.db`, `.local-content.json` or `.local-payment-key`. They are private development files. The local sandbox credentials and test records are intentionally not part of GitHub.

## Frontend build

Build on a machine with Node/npm installed:

```sh
npm ci
npm run build:netlify
```

The generated `dist/` directory contains the static React site. Upload that generated directory if you need a static preview. `dist/` is excluded from Git because it is a generated build. Public form submission, payments and admin functionality still require a compatible API at `/api/*`.

## Full site deployment work required

For a single full PythonAnywhere deployment, port the API to Flask (or another supported Python framework), preserving the current frontend's JSON API contracts:

1. WSGI entry point and React SPA fallback, with `/api/*` reserved for the backend.
2. Owner/adviser authentication, secure cookies, role checks, same-origin checks and rate limits. Never copy local preview's automatic owner authentication into production.
3. SQLite database migrations and private storage for content, enquiries, assessments, bookings, questions, feedback, team accounts and payment invoices.
4. Encrypted credential storage using a stable server key, with masked admin configuration responses.
5. Daraja OAuth, signed conversion quotes, STK initiation, independently verified callbacks and status queries; Flutterwave hosted cards; PayPal create/capture/verification. Preserve sandbox/live isolation and idempotency.
6. Scholarship HTML/PDF extraction and discovery, with the existing source restrictions and moderation workflow.
7. Functional and payment tests against the new backend before live activation.

Alternatively, the frontend could call an API hosted elsewhere, but same-origin routing or deliberate CORS/cookie settings and callback routing would need to be configured. That is a different deployment setup, not implemented by this Git push.

## Networking and callbacks

PythonAnywhere free accounts restrict outbound requests to allowlisted domains. Check the specific API hosts for the chosen account and region, including:

- `sandbox.safaricom.co.ke` and `api.safaricom.co.ke`
- `api.flutterwave.com`
- `api-m.sandbox.paypal.com` and `api-m.paypal.com`
- `api.frankfurter.dev`
- Any scholarship sources you refresh

Do not assume every host is permitted. Python HTTP libraries must honour the account's proxy settings where required. A blocked host requires an allowlist request or an account tier with suitable outbound access.

Once a working backend is deployed, the Daraja callback origin must be that deployed app's public HTTPS origin. The temporary development tunnel address must not be reused. Enter the deployed site's payment credentials separately in its admin and complete a sandbox end-to-end test before enabling live methods.
