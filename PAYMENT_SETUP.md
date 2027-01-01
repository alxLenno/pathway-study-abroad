# Payment setup

Configure credentials in **Admin → Payments → Payment setup**. Only the owner can read configuration status or save credentials; advisers and public users cannot. No merchant credentials have been entered or activated by this implementation.

## Available methods

- **M-Pesa: direct Safaricom Daraja M-Pesa Express STK Push.** No Flutterwave M-Pesa or other intermediary. Sandbox is the default; live mode requires approved Safaricom production credentials.
- **Debit/credit cards: Flutterwave hosted checkout** in USD, using the merchant secret entered in admin.
- **PayPal: Orders v2** in USD, with separate sandbox/live mode and server-side capture.

## Set up Daraja from the dashboard

1. Create or open your app at https://developer.safaricom.co.ke/ and enable M-Pesa Express. Get the Consumer Key, Consumer Secret and sandbox test details there.
2. In Payment setup, expand **M-Pesa · Safaricom Daraja**. Choose **Sandbox**.
3. Enter the Consumer Key, Consumer Secret, M-Pesa Express passkey and Business shortcode provided for your Daraja environment. Choose Paybill or Buy Goods to match the account. For Buy Goods, use Safaricom's assigned business shortcode and receiving Party B; do not guess these values. A blank Party B uses the shortcode.
4. Enter the **public HTTPS origin of this app**, such as `https://your-site.com`, with no callback path or query. This must reach the same server and database that handle checkout. Localhost cannot receive Safaricom callbacks. Use a deployed HTTPS test site or a public HTTPS tunnel pointing to your local app. Creating the public site/tunnel is a separate hosting step.
5. Tick **Offer this payment method** and press **Save settings**. Saved credentials are hidden. Leaving a secret field blank preserves the existing value.
6. Press **Test saved connection**. This checks OAuth authentication only and does not send an STK prompt, collect money, validate the shortcode/passkey or prove callback delivery.
7. Enable **Customer checkout**, then use a service's **Pay** button (or an invoice link) to perform an end-to-end sandbox payment with the Daraja test number from your portal.
8. Confirm a successful sandbox completion, cancellation, delayed/missing callback, verification query and repeated click before switching to live mode with approved live credentials.

Each STK request supplies its callback automatically:

`https://your-site.com/api/payments/daraja/callback?key=PER_REQUEST_PRIVATE_TOKEN`

The token is separate from the customer's invoice token. Do not remove it or paste a customer invoice token here. Callback IDs, amount, phone and receipt metadata are checked, then the server independently queries Safaricom. Browser redirects and unverified callbacks never mark an invoice paid. If a callback is delayed, the customer's **Check M-Pesa status** button uses Daraja's STK query API. Background checkout refresh checks for recorded callback results; it does not keep sending prompts.

## Cards and PayPal from admin

**Cards:** enter the Flutterwave secret and a webhook secret/hash. A test key is labelled as a test; use the live merchant secret only when ready. Save, then use **Test saved connection** to make a read-only API request without charging a card. Configure the same webhook hash in Flutterwave and point its webhook to:

`https://your-site.com/api/payments/webhook/flutterwave`

**PayPal:** enter the Client ID and Client Secret, choose Sandbox or Live, save and test OAuth. No order or payment is created by the connection test. An actual checkout creates an order; the server captures and verifies it when the customer returns and presses **Verify my payment**. PayPal webhooks are not implemented.

Enable each intended method and the master Customer checkout switch after saving. Daraja sandbox can run alongside live cards and live PayPal. A failed or incomplete configuration does not become an available public payment method.

## Currency and customer flow

- Fixed-price services have **Pay** buttons. The customer enters contact details and is sent to checkout. The invoice price is read from the server catalogue, not supplied by the browser. A per-document price covers one document.
- Services priced **From** require a quote first. In **Payments**, the owner can create a payment link from an agreed enquiry or approved consultation, entering the exact USD fee and email.
- Card and PayPal charge USD. M-Pesa fetches the latest available Frankfurter USD/KES reference rate, displays its date, rate and exact total, and rounds to the nearest **whole Kenyan shilling** for STK Push.
- The signed conversion quote is valid for 15 minutes. The customer confirms the KES amount before requesting the STK prompt. The server fixes that amount when the request starts; browser-supplied amounts are ignored. Missing, invalid or more-than-seven-day-old rates block conversion. No FX markup is added.
- The customer enters a Kenyan M-Pesa number and approves the phone prompt. The website never asks for an M-Pesa PIN, card number or CVV.
- Invoice links expire after 72 hours for new checkout starts. Verification remains available for payments already started.

## Secret storage and hosting

Apply migrations **0011**, **0012**, **0013** and **0014**, or their matching Netlify migrations. Local preview applies the migration journal when the development server starts.

Credential values are encrypted in the database using AES-GCM. The encryption key is derived from a stable server `PAYMENT_SETTINGS_KEY` of at least 16 characters, or the existing `ADMIN_PASSWORD` if no dedicated key is set. Use a strong dedicated key in production. Never set this as a `VITE_` variable, commit it, or enter it in a customer-facing form. Back it up securely and keep it stable across deployments. Changing the encryption key (or changing the admin password when it is the fallback) makes the stored credentials unreadable; plan rotation with secure recovery/re-entry.

Local Vite generates a private `.local-payment-key` automatically; it and `.local-preview.db` are excluded from Git. Keep them together to preserve local settings. Local credentials are not transferred to a deployed site's database. Enter production credentials separately in that site's admin.

Provider environment variables remain optional fallbacks when no admin settings are saved. `.env.example` lists them. Once admin configuration is saved, it takes precedence. Changing settings for a provider with an in-progress payment is blocked to prevent querying an old transaction through a different merchant account.

## Verification and limits

- STK acceptance is not payment success. The CheckoutRequestID/MerchantRequestID are saved, and the transaction remains Processing until independently verified.
- Successful sandbox transactions are labelled **Sandbox payment successful** with a separate **Test only — no real money collected** note and have no paid timestamp. Internally, the test invoice closes as cancelled with a `test:` transaction reference. Create a new invoice for a real payment after a completed test.
- Repeated clicks do not send a second STK request. Callback replay is idempotent. Query requests are throttled.
- A known cancelled/failed M-Pesa query closes the invoice unpaid. Ask the adviser for a new link after resolving the issue.
- If initiation times out without confirmed provider IDs, the invoice stays Processing to prevent an accidental duplicate debit. Check the provider's merchant portal before creating a replacement. There is no automatic or manual mark-paid shortcut, no blind retry and no local force-cancel for uncertain live transactions. Owners can end an unfinished sandbox attempt using the confirmed End sandbox test action, which never records a real payment.
- Paid invoices cannot be cancelled from this app. Refunds, disputes, chargebacks, fees, merchant onboarding and reconciliation are handled with the provider. This ledger does not automatically track refunds.
- Booking cancellation does not refund payment or remove a Calendar event. This app does not send a receipt email automatically.

References: https://developer.safaricom.co.ke/apis/MpesaExpressSimulate · https://developer.safaricom.co.ke/apis/MpesaExpressQuery · https://developer.flutterwave.com/docs/authentication · https://developer.paypal.com/api/rest/production/ · https://frankfurter.dev/

## Local end-to-end Daraja sandbox testing

Run the site with `npm run dev -- --port 5176`, then start `npm run dev:daraja-callback` in another terminal. The second process listens on `127.0.0.1:5178` and forwards only JSON POST requests to `/api/payments/daraja/callback?key=...` on the local app. It blocks `/admin`, settings, session and every other route. Do **not** expose the auto-authenticated Vite preview directly to a public tunnel.

With ngrok already installed and authenticated, run:

`ngrok http http://127.0.0.1:5178`

Set the generated HTTPS origin in the Daraja admin form, save, test OAuth, and use sandbox credentials/test number for the STK test. The callback origin alone is intentionally not a browsable copy of the website. Keep the website open locally. Restarting the tunnel can change its address; update the saved callback origin when that happens. Both the app, callback bridge and tunnel must stay running while awaiting results.

An STK test requires a sandbox test phone number. Do not switch to live mode for a test. Successful test completions remain unpaid in the ledger.

Daraja request rejections show only an allowlisted invalid field and numeric provider code. The app never returns the raw provider error body or any credentials. A direct rejection closes the attempt unpaid; timeouts and uncertain responses remain Processing until reconciled. The standard sandbox shortcode 174379 is validated as Paybill with matching Party B before saving.

## Adjustable sandbox test amounts

In **Payments → Payment setup → M-Pesa**, use **Test a payment amount** while the saved environment is Sandbox. Choose $1, $20, $25 or enter any positive USD amount with up to two decimal places. Create the test checkout, open it, review the current-rate KES total, enter the test phone number and send the sandbox prompt.

These dedicated test invoices only allow M-Pesa sandbox, even if live card or PayPal credentials are configured. Switching Daraja to live prevents using those old test invoices for a real charge. Creating or opening a test checkout alone does not send a prompt. Test payments remain marked as sandbox successes with no real money collected.
