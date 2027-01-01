const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const emailLogoCid = 'gg-consult-logo';

export function serviceEmail({invoice, service, senderName, publicOrigin}) {
  const amount = 'USD ' + (Number(invoice.usd_minor) / 100).toFixed(2);
  const reference = invoice.id.slice(0, 8);
  const link = publicOrigin + '/checkout?invoice=' + encodeURIComponent(invoice.token);
  const details = service?.details || [];
  const subject = senderName + ' — your service request';
  const body = [
    'Hello ' + invoice.name + ',', '',
    'You requested ' + invoice.title + ' through the ' + senderName + ' website. Here is your request summary and the fee to continue.', '',
    'YOUR SERVICE', invoice.title, ...(service?.outcome ? [service.outcome] : []),
    ...(details.length ? ['', 'What is included', ...details.map(v => '• ' + v)] : []), '',
    'PAYMENT SUMMARY', 'Amount due: ' + amount, 'Status: Awaiting payment', 'Reference: ' + reference, '',
    'Review your request and continue to checkout:', link, '',
    'Opening the link does not charge you. Choose an available payment method and review the total before confirming.',
    'For M-Pesa, confirm the KES total and phone number before a prompt is requested. Enter your PIN only on your phone.', '',
    'Need help or did not request this service? Reply to this email before making a payment.', '',
    senderName, 'Study Abroad · Admissions Coaching',
    'Scholarship and admission decisions are made by the relevant providers. This email is a request summary, not a payment receipt.'
  ].join('\n');
  const e = escape;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(subject)}</title></head>
<body style="margin:0;padding:0;background:#f2f6fb;color:#19364f;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">Your ${e(invoice.title)} request · ${e(amount)} · Awaiting payment</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f6fb"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #dce6f0;border-radius:16px">
<tr><td align="center" style="padding:0 24px;border-bottom:1px solid #e5edf5"><img src="cid:${emailLogoCid}" width="210" height="210" alt="GG Consult — Study Abroad and Admissions Coaching" style="display:block;width:210px;height:210px;max-width:100%;border:0"></td></tr>
<tr><td style="padding:28px 28px 16px"><p style="margin:0 0 10px;color:#1566ae;font-size:11px;font-weight:bold;letter-spacing:1.4px">YOUR SERVICE REQUEST</p>
<h1 style="margin:0 0 20px;font-size:27px;line-height:1.3;color:#0b2e50">Your next step, clearly outlined.</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.7">Hello ${e(invoice.name)},</p>
<p style="margin:0;font-size:15px;line-height:1.7;color:#50677b">You requested <strong style="color:#19364f">${e(invoice.title)}</strong> through the ${e(senderName)} website. Here is your request summary and the fee to continue.</p></td></tr>
<tr><td style="padding:12px 28px 24px"><h2 style="margin:0 0 10px;font-size:19px;line-height:1.4;color:#0b2e50">${e(invoice.title)}</h2>
${service?.outcome ? `<p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#50677b">${e(service.outcome)}</p>` : ''}
${details.length ? `<p style="margin:0 0 8px;font-size:13px;font-weight:bold">What is included</p><ul style="margin:0;padding-left:20px;color:#50677b;font-size:14px;line-height:1.8">${details.map(v=>`<li style="margin-bottom:6px">${e(v)}</li>`).join('')}</ul>` : ''}</td></tr>
<tr><td style="padding:0 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f8fd;border:1px solid #dce7f2;border-radius:10px">
<tr><td style="padding:20px 20px 8px;font-size:12px;color:#50677b">AMOUNT DUE</td><td align="right" style="padding:20px 20px 8px;font-size:12px;color:#50677b">REFERENCE</td></tr>
<tr><td style="padding:0 20px 18px;font-size:26px;font-weight:bold;color:#0b2e50">${e(amount)}</td><td align="right" style="padding:0 20px 18px;font-size:14px;color:#19364f">${e(reference)}</td></tr>
<tr><td colspan="2" style="padding:12px 20px;border-top:1px solid #dce7f2;font-size:13px;color:#735313">Awaiting payment · No payment confirmed</td></tr></table></td></tr>
<tr><td align="center" style="padding:26px 28px 16px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#1566ae" style="border-radius:8px;text-align:center"><a href="${e(link)}" style="display:inline-block;padding:16px 28px;border:1px solid #1566ae;border-radius:8px;color:#ffffff;font-size:15px;font-weight:bold;text-decoration:none">Review &amp; continue to checkout</a></td></tr></table></td></tr>
<tr><td style="padding:0 28px 26px"><p style="margin:0 0 12px;font-size:13px;line-height:1.7;color:#50677b">Opening checkout does not charge you. Review the payment method and total before confirming. For M-Pesa, the KES total is shown before you request a prompt. Enter your PIN only on your phone.</p>
<p style="margin:0;font-size:12px;line-height:1.7;color:#50677b">Button not opening? <a href="${e(link)}" style="color:#1566ae;text-decoration:underline">Open your checkout page</a>.</p></td></tr>
<tr><td style="padding:22px 28px;background:#f8fafc;border-top:1px solid #e5edf5"><p style="margin:0 0 8px;font-size:14px;font-weight:bold;color:#0b2e50">We are here to help.</p><p style="margin:0;font-size:13px;line-height:1.7;color:#50677b">Questions, changes, or did not request this service? Reply to this email before making a payment.</p></td></tr>
<tr><td align="center" style="padding:20px 28px 24px"><p style="margin:0 0 8px;font-size:12px;color:#50677b">${e(senderName)} · Study Abroad &amp; Admissions Coaching</p><p style="margin:0;font-size:11px;line-height:1.7;color:#657b8d">Scholarship and admission decisions are made by the relevant providers.<br>This is a request summary, not a payment receipt.</p></td></tr>
</table></td></tr></table></body></html>`;
  return {subject, body, html};
}
