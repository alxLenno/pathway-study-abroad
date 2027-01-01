# Gmail communication email

Use **Dashboard → Email** (`/admin#email`) to change the default account used to communicate with customers. There is no email sandbox/live switch. When enabled and connected, Gmail sends real emails.

## Configure the account

1. Turn on Google 2-Step Verification and create an App Password: https://myaccount.google.com/apppasswords . Availability depends on the account's security policy; work/school administrators may restrict it. Do not use the normal Google account password.
2. Enter the **Default sending email** and **Sender display name**. The default account initially shown is `lennoxkahati@gmail.com`; change it to the Gmail or Google Workspace account you want to use.
3. Enter that account's 16-character Google App Password. Spaces between groups are accepted. Save it only in the admin form, never in chat or Git.
4. Enter the deployed site's **public HTTPS website address**. Customer payment links point to this origin. A localhost address is not accessible to customers on other devices, and the callback-only ngrok tunnel does not serve checkout pages.
5. Enable **Email service and payment details** and save. Blank password fields retain the saved password for the same account. Changing the address clears the old password; supply the new account's matching App Password before enabling sending.
6. Optionally press **Check saved connection** to verify SMTP authentication. This does not send an email and is not a separate sending mode.

## Customer flow

1. The customer chooses a fixed-price service and fills in their contact details.
2. Pressing **Continue to payment** creates an unpaid invoice. The site emails the selected service summary, inclusions, USD amount due, reference and checkout link, when Gmail sending is enabled.
3. The email says **Awaiting payment**, not Paid. Its M-Pesa note explains that the exact KES total is calculated and shown at checkout.
4. The customer chooses a payment method. For M-Pesa, they review the conversion, enter a Kenyan phone number and confirm before the site sends the STK prompt. Creating an invoice or sending the email never initiates that prompt.
5. Quotes for From-priced services can also be emailed when the owner creates their agreed invoice in Payments.

Replies go to the default sending account. Dedicated sandbox test invoices never send customer emails. This feature does not automatically email payment receipts or revive the legacy study-plan email endpoint.

## Sending history and reliability

Dashboard → Email shows recent recipients, subjects and send statuses. `Sent` means Gmail's SMTP server accepted the message, not a guarantee it reached the inbox. Customers may need to check spam.

Each invoice has one service/payment-details email record. Repeated form submissions do not send duplicates. An email failure does not block checkout or lose the service enquiry. Definite failures can be retried from history; uncertain attempts must be checked in Gmail Sent before any manual follow-up to avoid duplicate mail. There is no blind automatic retry after an uncertain SMTP result. The site limits newly created customer email messages to 100 per day; Google may apply additional account limits.

## Storage and runtime

Apply migration `0015_gmail_email.sql` (or its matching Netlify migration). Local preview applies the migration journal on server start.

Gmail credentials are AES-GCM encrypted using the existing stable `PAYMENT_SETTINGS_KEY` (or the existing admin password fallback). The Gmail credential record uses separate authenticated metadata from the payment settings. Saved App Passwords are never returned to the browser. Keep the server key stable; see PAYMENT_SETUP.md for key backup/rotation notes.

The Node server adapter uses Nodemailer over `smtp.gmail.com:465` with certificate verification and implicit TLS. Local Vite and Netlify Functions provide the sending adapter; the browser does not connect to SMTP or receive Gmail credentials. A host without the adapter reports that email sending is unavailable. The original browser-only edge runtime cannot send through this SMTP adapter.

PythonAnywhere still needs the separate Python backend conversion described in PYTHONANYWHERE_SETUP.md. The Gmail feature does not make the JavaScript backend uploadable there unchanged. A future Python adapter can use Gmail SMTP while preserving the same API contracts; check the chosen account's networking rules.

References:
- https://support.google.com/accounts/answer/185833
- https://nodemailer.com/guides/using-gmail
- https://nodemailer.com/smtp
